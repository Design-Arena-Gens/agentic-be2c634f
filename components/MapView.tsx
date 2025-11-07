import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import L, { LatLngBoundsExpression } from "leaflet";
import type { FeatureCollection, Geometry, GeoJsonObject } from "geojson";
import type { DwaparFeatureCollection, DwaparProperties } from "../types/dwapar";

const iconUrls = {
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png"
};

L.Icon.Default.mergeOptions(iconUrls);

function collectCoordinates(geometry: Geometry, collector: (coords: [number, number]) => void) {
  const traverse = (coords: unknown): void => {
    if (!Array.isArray(coords)) return;
    if (coords.length === 0) return;
    const first = coords[0];
    if (typeof first === "number" && typeof coords[1] === "number") {
      collector(coords as [number, number]);
      return;
    }
    (coords as unknown[]).forEach(traverse);
  };

  switch (geometry.type) {
    case "Point":
      collector(geometry.coordinates as [number, number]);
      break;
    case "GeometryCollection":
      geometry.geometries.forEach((geom) => collectCoordinates(geom, collector));
      break;
    default:
      traverse(geometry.coordinates);
  }
}

function BoundsHandler({ bounds }: { bounds?: LatLngBoundsExpression }) {
  const map = useMap();

  useEffect(() => {
    if (!bounds) return;
    map.fitBounds(bounds, { padding: [40, 40] });
  }, [map, bounds]);

  return null;
}

export default function MapView({ data }: { data: DwaparFeatureCollection }) {
  const bounds = useMemo<LatLngBoundsExpression | undefined>(() => {
    const points: [number, number][] = [];

    data.features.forEach((feature) => {
      if (!feature.geometry) return;
      collectCoordinates(feature.geometry, (coords) => {
        const [lng, lat] = coords;
        points.push([lat, lng]);
      });
    });

    if (!points.length) return undefined;

    return L.latLngBounds(points);
  }, [data]);

  return (
    <MapContainer
      className="map-container"
      center={[23.5, 80]}
      zoom={5}
      scrollWheelZoom
      bounds={bounds}
      style={{ width: "100%", height: "100%" }}
    >
      <BoundsHandler bounds={bounds} />
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/rastertiles/light_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <GeoJSON
        data={data as GeoJsonObject}
        pointToLayer={(feature, latlng) =>
          L.marker(latlng, {
            title: `${feature.properties?.name ?? "Legendary Site"}`
          })
        }
        style={() => ({
          color: "#2e6f95",
          weight: 1.5,
          fillColor: "#72a0c1",
          fillOpacity: 0.35
        })}
        onEachFeature={(feature, layer) => {
          const properties = feature.properties as DwaparProperties | undefined;
          if (!properties) return;

          const name = String(properties.name ?? "Unnamed Site");
          const category = properties.category ? String(properties.category) : undefined;
          const eraRole = properties.eraRole ? String(properties.eraRole) : undefined;
          const modernEquivalent = properties.modernEquivalent
            ? String(properties.modernEquivalent)
            : undefined;
          const notes = properties.notes ? String(properties.notes) : undefined;

          const popupContent = `
            <div>
              <h3 style="margin: 0 0 6px 0; font-size: 1rem;">${name}</h3>
              ${category ? `<p><strong>Type:</strong> ${category}</p>` : ""}
              ${eraRole ? `<p><strong>Era Role:</strong> ${eraRole}</p>` : ""}
              ${modernEquivalent ? `<p><strong>Modern Equivalent:</strong> ${modernEquivalent}</p>` : ""}
              ${notes ? `<p>${notes}</p>` : ""}
            </div>
          `;

          layer.bindPopup(popupContent);
        }}
      />
    </MapContainer>
  );
}
