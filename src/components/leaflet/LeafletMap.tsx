"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "leaflet-routing-machine";
import { useEffect, useMemo } from "react";
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import type { PantiListItem } from "@/components/PantiMap";

const DEFAULT_CENTER: [number, number] = [-6.1783, 106.6319]; // Tangerang (approx)

function fixLeafletDefaultIcons() {
  // Leaflet's default icon URLs break in many bundlers unless set explicitly.
  const iconRetinaUrl = new URL(
    "leaflet/dist/images/marker-icon-2x.png",
    import.meta.url,
  ).toString();
  const iconUrl = new URL(
    "leaflet/dist/images/marker-icon.png",
    import.meta.url,
  ).toString();
  const shadowUrl = new URL(
    "leaflet/dist/images/marker-shadow.png",
    import.meta.url,
  ).toString();

  L.Icon.Default.mergeOptions({ iconRetinaUrl, iconUrl, shadowUrl });
}

function RoutingLayer({
  userPos,
  routeTo,
}: {
  userPos: { lat: number; lng: number } | null;
  routeTo: PantiListItem | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (!userPos) return;
    if (!routeTo) return;
    if (typeof routeTo.lat !== "number" || typeof routeTo.lng !== "number") return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const routing = (L as any).Routing.control({
      waypoints: [
        L.latLng(userPos.lat, userPos.lng),
        L.latLng(routeTo.lat, routeTo.lng),
      ],
      router: (L as any).Routing.osrmv1({
        serviceUrl: "https://router.project-osrm.org/route/v1",
      }),
      addWaypoints: false,
      draggableWaypoints: false,
      routeWhileDragging: false,
      fitSelectedRoutes: true,
      showAlternatives: false,
      lineOptions: {
        styles: [{ color: "#18181b", opacity: 0.9, weight: 5 }],
      },
      // Hide the turn-by-turn panel; keep only the route line.
      collapsible: false,
      show: false,
    }).addTo(map);

    return () => {
      try {
        map.removeControl(routing);
      } catch {
        // ignore
      }
    };
  }, [map, routeTo, userPos]);

  return null;
}

export default function LeafletMap({
  items,
  userPos,
  radius,
  routeTo,
  onRouteToChange,
}: {
  items: PantiListItem[];
  userPos: { lat: number; lng: number } | null;
  radius: number;
  routeTo: PantiListItem | null;
  onRouteToChange: (id: string | null) => void;
}) {
  useEffect(() => {
    fixLeafletDefaultIcons();
  }, []);

  const center = useMemo<[number, number]>(() => {
    if (userPos) return [userPos.lat, userPos.lng];
    const first = items.find((i) => typeof i.lat === "number" && typeof i.lng === "number");
    if (first?.lat != null && first?.lng != null) return [first.lat, first.lng];
    return DEFAULT_CENTER;
  }, [items, userPos]);

  return (
    <MapContainer
      center={center}
      zoom={userPos ? 13 : 11}
      className="h-[75vh] w-full"
      scrollWheelZoom
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <RoutingLayer userPos={userPos} routeTo={routeTo} />

      {userPos ? (
        <>
          <Marker position={[userPos.lat, userPos.lng]}>
            <Popup>You are here</Popup>
          </Marker>
          <Circle
            center={[userPos.lat, userPos.lng]}
            radius={radius}
            pathOptions={{ color: "#18181b", fillColor: "#18181b", fillOpacity: 0.08 }}
          />
        </>
      ) : null}

      {items
        .filter((p) => typeof p.lat === "number" && typeof p.lng === "number")
        .map((p) => (
          <Marker key={p.id} position={[p.lat as number, p.lng as number]}>
            <Popup>
              <div className="space-y-1">
                <div className="font-semibold">{p.name}</div>
                <div className="text-xs text-zinc-700">{p.address}</div>
                {userPos ? (
                  <button
                    type="button"
                    className="rounded-lg bg-zinc-900 px-2 py-1 text-xs font-medium text-white hover:bg-zinc-800"
                    onClick={() => onRouteToChange(p.id)}
                  >
                    Directions
                  </button>
                ) : (
                  <div className="text-xs text-zinc-600">
                    Enable location for directions.
                  </div>
                )}
                <a
                  className="text-xs font-medium text-blue-700 underline"
                  href={`/panti/${p.id}`}
                >
                  View details
                </a>
              </div>
            </Popup>
          </Marker>
        ))}
    </MapContainer>
  );
}

