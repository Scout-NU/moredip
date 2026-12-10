
"use client";

import { useEffect, useState } from "react";
import { STORE_LOCATIONS } from "./store-locations";
import "./fulfillment-finder.css";
import dynamic from "next/dynamic";

const FulfillmentMapView = dynamic(
  () => import("./fulfillment-map-view"),
  {
    ssr: false,
    loading: () => <div className="fulfillment-map-loading">Loading map...</div>,
  }
);

type FulfillmentMethod = "delivery" | "pickup" | "retail";

type ZipResponse = {
  places: {
    latitude: string;
    longitude: string;
  }[];
};

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) {
  const R = 3958.8; // Earth's radius in miles

  const toRadians = (degrees: number) =>
    (degrees * Math.PI) / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(a));
}

export default function FulfillmentFinder({
  onCheckoutEligibleChange,
}: {
  /* Told whether the shopper has a ZIP inside the delivery zone */
  onCheckoutEligibleChange?: (eligible: boolean) => void;
} = {}) {
  const [method, setMethod] =
    useState<FulfillmentMethod>("delivery");

  const [zip, setZip] = useState("");
  const [loading, setLoading] = useState(false);
  const [distance, setDistance] = useState<number | null>(null);
  const [deliveryAvailable, setDeliveryAvailable] =
    useState<boolean | null>(null);
  const [error, setError] = useState("");
  const [customerLocation, setCustomerLocation] =
  useState<[number, number] | null>(null);

  // For now, checkout is only open to shoppers whose ZIP passes the delivery check
  const checkoutEligible = method === "delivery" && deliveryAvailable === true;

  useEffect(() => {
    onCheckoutEligibleChange?.(checkoutEligible);
  }, [checkoutEligible, onCheckoutEligibleChange]);

  useEffect(() => () => onCheckoutEligibleChange?.(false), [onCheckoutEligibleChange]);

  const checkDelivery = async () => {
    setError("");
    setDistance(null);
    setDeliveryAvailable(null);

    if (!/^\d{5}$/.test(zip)) {
      setError("Please enter a valid 5-digit ZIP code.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `https://api.zippopotam.us/us/${zip}`
      );

      if (!response.ok) {
        throw new Error("ZIP code not found.");
      }

      const data: ZipResponse = await response.json();

      const place = data.places?.[0];

      if (!place) {
        throw new Error("Unable to locate this ZIP code.");
      }

      const customerLat = Number(place.latitude);
      const customerLon = Number(place.longitude);
      setCustomerLocation([customerLat, customerLon]);

      const boston = STORE_LOCATIONS.boston;

      const miles = calculateDistance(
        boston.latitude,
        boston.longitude,
        customerLat,
        customerLon
      );

      const roundedDistance = Number(miles.toFixed(1));

      setDistance(roundedDistance);
      setDeliveryAvailable(miles <= boston.deliveryRadius);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const changeMethod = (newMethod: FulfillmentMethod) => {
    setMethod(newMethod);
    setError("");
    setDistance(null);
    setDeliveryAvailable(null);
  };

  return (
    <section className="fulfillment-finder">
      <h3>How would you like your MoreDip?</h3>

      <div className="fulfillment-options">
        <button
          type="button"
          className={`fulfillment-option ${
            method === "delivery" ? "selected" : ""
          }`}
          onClick={() => changeMethod("delivery")}
        >
          <span>Delivery</span>
          <small>Within 20 miles of Boston</small>
        </button>

        <button
          type="button"
          className={`fulfillment-option ${
            method === "pickup" ? "selected" : ""
          }`}
          onClick={() => changeMethod("pickup")}
        >
          <span>Local Pickup</span>
          <small>Downtown Boston</small>
        </button>

        <button
          type="button"
          className={`fulfillment-option ${
            method === "retail" ? "selected" : ""
          }`}
          onClick={() => changeMethod("retail")}
        >
          <span>Shop In-Store</span>
          <small>New York City</small>
        </button>
      </div>
      {method === "delivery" && (
        <div className="fulfillment-details">
          <label htmlFor="delivery-zip">
            Enter your ZIP code
          </label>

          <div className="zip-input-row">
            <input
              id="delivery-zip"
              type="text"
              inputMode="numeric"
              maxLength={5}
              placeholder="e.g. 02111"
              value={zip}
              onChange={(e) => {
                setZip(e.target.value.replace(/\D/g, ""));
                setDistance(null);
                setDeliveryAvailable(null);
                setCustomerLocation(null);
                setError("");
              }}
            />

            <button
              type="button"
              onClick={checkDelivery}
              disabled={loading}
            >
              {loading ? "Checking..." : "Check"}
            </button>
          </div>

          {error && (
            <p className="fulfillment-error">{error}</p>
          )}

          {deliveryAvailable === true && (
            <div className="fulfillment-success">
              <strong>You are in our delivery zone!</strong>
              <p>
                Your ZIP code is approximately {distance} miles
                from downtown Boston.
              </p>
            </div>
          )}

          {deliveryAvailable === false && (
            <div className="fulfillment-error">
              <strong>Outside our delivery area.</strong>
              <p>
                We are currently delivering within 20 miles
                of downtown Boston.
              </p>
            </div>
          )}

          <small className="fulfillment-note">
            Delivery eligibility is estimated using your ZIP
            code.
          </small>
        </div>
      )}

      {method === "pickup" && (
        <div className="fulfillment-location">
          <strong>{STORE_LOCATIONS.boston.name}</strong>
          <p>{STORE_LOCATIONS.boston.address}</p>
          <small>Pickup location · Downtown Boston</small>
        </div>
      )}

      {method === "retail" && (
        <div className="fulfillment-location">
          <strong>{STORE_LOCATIONS.nyc.name}</strong>
          <p>{STORE_LOCATIONS.nyc.address}</p>
          <small>Find MoreDip in-store · New York City</small>
        </div>
      )}

      {/* INTERACTIVE MAP */}
        
        <div className="fulfillment-map-section">
            <div className="fulfillment-map-heading">
                <strong>
                {method === "retail"
                    ? "Find us in NYC"
                    : method === "pickup"
                    ? "Your pickup location"
                    : "Our Boston delivery area"}
                </strong>

                <span>
                {method === "retail"
                    ? "The Shelf · Greenwich Village"
                    : "AMC Boston Common · Boston"}
                </span>
            </div>

            <FulfillmentMapView
                mode={method}
                customerLocation={customerLocation}
            />

            <p className="fulfillment-map-caption">
                {method === "delivery"
                ? "Check whether your ZIP code falls within our 20-mile delivery area."
                : method === "pickup"
                ? "Pickup is available at AMC Boston Common 19."
                : "Find MoreDip at The Shelf in Greenwich Village, NYC."}
            </p>
        </div>

    </section>
  );
}
