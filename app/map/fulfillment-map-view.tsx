
"use client";

import {
  MapContainer,
  TileLayer,
  Circle,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";
import { useEffect } from "react";

type Props = {
  mode: "delivery" | "pickup" | "retail";
  customerLocation: [number, number] | null;
};

const BOSTON: [number, number] = [42.35315, -71.06398];
const NYC: [number, number] = [40.7327, -73.9982];

function MapZoom({
  mode,
  customerLocation,
}: Props) {
  const map = useMap();

  useEffect(() => {
    if (mode === "retail") {
      map.flyTo(NYC, 16, { duration: 1.2 });
    } else if (mode === "pickup") {
      map.flyTo(BOSTON, 15, { duration: 1.2 });
    } else if (customerLocation) {
      map.flyTo(customerLocation, 11, { duration: 1.2 });
    } else {
      map.flyTo(BOSTON, 10, { duration: 1.2 });
    }
  }, [mode, customerLocation, map]);

  return null;
}

export default function FulfillmentMapView({
  mode,
  customerLocation,
}: Props) {
  return (
    <div className="fulfillment-map">
      <MapContainer
        center={BOSTON}
        zoom={10}
        scrollWheelZoom
        className="fulfillment-leaflet-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapZoom
          mode={mode}
          customerLocation={customerLocation}
        />

        {mode !== "retail" && (
          <>
            <Circle
              center={BOSTON}
              radius={20 * 1609.344}
              pathOptions={{
                color: "#d62050",
                fillColor: "#d62050",
                fillOpacity: 0.12,
                weight: 2,
              }}
            />

            <CircleMarker
              center={BOSTON}
              radius={8}
              pathOptions={{
                color: "#111",
                fillColor: "#ffd208",
                fillOpacity: 1,
                weight: 2,
              }}
            >
              <Popup>
                <strong>AMC Boston Common 19</strong>
                <br />
                175 Tremont St, Boston, MA 02111
              </Popup>
            </CircleMarker>
          </>
        )}

        {mode === "retail" && (
          <CircleMarker
            center={NYC}
            radius={8}
            pathOptions={{
              color: "#111",
              fillColor: "#ffd208",
              fillOpacity: 1,
              weight: 2,
            }}
          >
            <Popup>
              <strong>The Shelf</strong>
              <br />
              58 W 8th St, New York, NY 10011
            </Popup>
          </CircleMarker>
        )}

        {customerLocation && mode !== "retail" && (
          <CircleMarker
            center={customerLocation}
            radius={7}
            pathOptions={{
              color: "#fff",
              fillColor: "#e00035",
              fillOpacity: 1,
              weight: 2,
            }}
          >
            <Popup>
              <strong>Your ZIP code</strong>
              <br />
              Approximate location
            </Popup>
          </CircleMarker>
        )}
      </MapContainer>
    </div>
  );
}
