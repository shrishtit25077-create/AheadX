import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import { Plus, Minus, LocateFixed } from "lucide-react";

// Primary NH-48 arterial path (SW to NE) + Sohna Road / Interchange connector
const PRIMARY_CORRIDOR_POLYLINE = [
  [28.4110, 77.0390], // South Tunnel Entry Portal
  [28.4380, 77.0315],
  [28.4595, 77.0266], // Highway Junction Sector 4
  [28.4680, 77.0490], // Expressway Mid-Corridor 8
  [28.4812, 77.0821], // North Overpass Curve
  [28.5020, 77.1040], // West Toll Approach Sector
];

const CONNECTOR_POLYLINE = [
  [28.4350, 77.0610], // East Interchange Slipway
  [28.4520, 77.0545],
  [28.4680, 77.0490], // Merges into Expressway Mid-Corridor 8
];

const SAMPLE_VEHICLE_POINTS = [
  { id: "veh-185", label: "Vehicle #185 (Wrong-Side Sample)", pos: [28.4622, 77.0325], alert: true },
  { id: "veh-72", label: "Vehicle #72 (Stationary Sample)", pos: [28.4785, 77.0755], alert: true },
  { id: "veh-104", label: "Vehicle #104 (Speed Sample)", pos: [28.4712, 77.0565], alert: true },
  { id: "veh-41", label: "Vehicle #41 (Normal Flow)", pos: [28.4435, 77.0305], alert: false },
  { id: "veh-19", label: "Vehicle #19 (Normal Flow)", pos: [28.4230, 77.0365], alert: false },
];

function createRiskPin(riskColor, selected) {
  const color =
    riskColor === "red" ? "#DC4545" : riskColor === "yellow" ? "#E5A13B" : "#15966B";
  const size = selected ? 26 : 20;
  const dot = selected ? 12 : 10;

  return L.divIcon({
    className: "aheadx-risk-pin",
    html: `
      <div style="position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;">
        <div style="position:absolute;inset:0;border-radius:50%;background:${color};opacity:${selected ? "0.35" : "0.22"};"></div>
        <div style="width:${dot}px;height:${dot}px;border-radius:50%;background:${color};border:2px solid #FFFFFF;box-shadow:0 2px 6px rgba(0,0,0,0.5);"></div>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -10],
  });
}

function createCameraPin() {
  return L.divIcon({
    className: "aheadx-cam-pin",
    html: `
      <div style="width:18px;height:18px;border-radius:4px;background:#17232D;border:1.5px solid #2563EB;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.45);">
        <div style="width:6px;height:6px;border-radius:50%;background:#2563EB;"></div>
      </div>
    `,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -10],
  });
}

function createVehiclePin(alert) {
  const bg = alert ? "#DC4545" : "#15966B";
  return L.divIcon({
    className: "aheadx-veh-pin",
    html: `<div style="width:9px;height:9px;border-radius:50%;background:${bg};border:1.5px solid #FFFFFF;box-shadow:0 1px 4px rgba(0,0,0,0.45);"></div>`,
    iconSize: [9, 9],
    iconAnchor: [4.5, 4.5],
  });
}

function MapController({ focusCoords, defaultCenter }) {
  const map = useMap();

  useEffect(() => {
    if (focusCoords) {
      map.flyTo(focusCoords, 13, { duration: 0.65 });
    } else {
      map.flyTo(defaultCenter, 12, { duration: 0.65 });
    }
  }, [focusCoords, defaultCenter, map]);

  return (
    <div className="absolute bottom-8 right-4 z-[400] flex items-center gap-1 bg-white border border-[#E8EBEA] rounded-md p-1 shadow-md">
      <button
        type="button"
        onClick={() => map.zoomIn()}
        aria-label="Zoom in"
        title="Zoom in"
        className="p-1.5 rounded text-[#111820] hover:bg-[#F7F8F7] transition"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => map.zoomOut()}
        aria-label="Zoom out"
        title="Zoom out"
        className="p-1.5 rounded text-[#111820] hover:bg-[#F7F8F7] transition"
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => map.flyTo(defaultCenter, 12, { duration: 0.5 })}
        aria-label="Recenter corridor"
        title="Recenter corridor"
        className="p-1.5 rounded text-[#15966B] hover:bg-[#F7F8F7] transition"
      >
        <LocateFixed className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

const DEFAULT_CENTER = [28.462, 77.06];

export default function UrbanRiskMap({
  markers = [],
  selectedZone,
  onSelectZone,
  onInspectCamera,
  layers = { network: true, heatmap: true, cameras: true, vehicles: true },
  focusCoords = null,
}) {
  const selectedSegmentColor =
    selectedZone?.riskColor === "red"
      ? "#DC4545"
      : selectedZone?.riskColor === "yellow"
      ? "#E5A13B"
      : "#15966B";

  return (
    <MapContainer
      center={DEFAULT_CENTER}
      zoom={12}
      zoomControl={false}
      scrollWheelZoom={true}
      className="w-full h-full"
    >
      {/* OpenStreetMap Standard Tiles styled into a dark charcoal urban basemap (no API key required) */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        className="aheadx-dark-map-tiles"
        maxZoom={19}
      />

      <MapController focusCoords={focusCoords} defaultCenter={DEFAULT_CENTER} />

      {/* Road Network Route Connections */}
      {layers.network && (
        <>
          <Polyline
            positions={PRIMARY_CORRIDOR_POLYLINE}
            pathOptions={{ color: "#2563EB", weight: 3.5, opacity: 0.85 }}
          />
          <Polyline
            positions={CONNECTOR_POLYLINE}
            pathOptions={{ color: "#2563EB", weight: 2.5, opacity: 0.65, dashArray: "5 5" }}
          />
          {selectedZone && (
            <Circle
              center={selectedZone.coordinates}
              radius={450}
              pathOptions={{
                color: selectedSegmentColor,
                weight: 2,
                opacity: 0.9,
                fillOpacity: 0,
              }}
            />
          )}
        </>
      )}

      {/* Risk Heatmap Radii */}
      {layers.heatmap &&
        markers.map((marker) => {
          const color =
            marker.riskColor === "red"
              ? "#DC4545"
              : marker.riskColor === "yellow"
              ? "#E5A13B"
              : "#15966B";
          const radius = marker.riskColor === "red" ? 1150 : marker.riskColor === "yellow" ? 800 : 520;
          return (
            <Circle
              key={`heat-${marker.id}`}
              center={marker.coordinates}
              radius={radius}
              pathOptions={{
                color,
                weight: 1,
                opacity: 0.4,
                fillColor: color,
                fillOpacity: marker.riskColor === "red" ? 0.22 : 0.14,
              }}
            />
          );
        })}

      {/* Sample Vehicle Position Markers */}
      {layers.vehicles &&
        SAMPLE_VEHICLE_POINTS.map((veh) => (
          <Marker key={veh.id} position={veh.pos} icon={createVehiclePin(veh.alert)}>
            <Popup>
              <div className="text-xs font-sans">
                <div className="font-semibold text-white">{veh.label}</div>
                <div className="text-[11px] text-slate-300 font-mono-tech mt-0.5">
                  Illustrative tracked object
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

      {/* Camera Node Markers */}
      {layers.cameras &&
        markers.map((marker) => (
          <Marker
            key={`cam-${marker.id}`}
            position={[marker.coordinates[0] + 0.0022, marker.coordinates[1] + 0.0026]}
            icon={createCameraPin()}
            eventHandlers={{
              click: () => {
                if (onSelectZone) onSelectZone(marker);
              },
            }}
          >
            <Popup>
              <div className="space-y-1.5 text-xs font-sans">
                <div className="font-bold text-white">{marker.camera}</div>
                <div className="text-[11px] text-slate-300">{marker.name}</div>
                {onInspectCamera && (
                  <button
                    type="button"
                    onClick={() => onInspectCamera(marker.camera)}
                    className="mt-1 text-[11px] font-semibold text-[#15966B] hover:underline"
                  >
                    Inspect Sample Feed →
                  </button>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

      {/* Risk Hotspot / Location Markers */}
      {markers.map((marker) => (
        <Marker
          key={marker.id}
          position={marker.coordinates}
          icon={createRiskPin(marker.riskColor, selectedZone?.id === marker.id)}
          eventHandlers={{
            click: () => onSelectZone && onSelectZone(marker),
          }}
        >
          <Popup>
            <div className="space-y-1 text-xs font-sans">
              <div className="font-bold text-white">{marker.name}</div>
              <div className="text-[11px] text-slate-300 font-mono-tech">
                {marker.roadType} · {marker.camera}
              </div>
              <div
                className="text-[11px] font-semibold pt-0.5"
                style={{
                  color:
                    marker.riskColor === "red"
                      ? "#F87171"
                      : marker.riskColor === "yellow"
                      ? "#FBBF24"
                      : "#34D399",
                }}
              >
                {marker.lastDetectedEvent}
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
