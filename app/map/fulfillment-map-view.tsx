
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
    const [target, zoom]: [[number, number], number] =
      mode === "retail" ? [NYC, 16]
      : mode === "pickup" ? [BOSTON, 15]
      : customerLocation ? [customerLocation, 11]
      : [BOSTON, 10];

    // While the cart popup is closed the map has no size, and an animated
    // flyTo works out NaN coordinates and throws. Jump there instead.
    const size = map.getSize();
    if (!size.x || !size.y) {
      map.setView(target, zoom, { animate: false });
    } else {
      map.flyTo(target, zoom, { duration: 1.2 });
    }
  }, [mode, customerLocation, map]);

  // Redraw the map once the popup opens and it gets a real size
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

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
