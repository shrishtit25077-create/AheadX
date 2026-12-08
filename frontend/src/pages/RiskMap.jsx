import React, { useState } from "react";
import { Eye, Layers, MapPin, ChevronLeft, ChevronRight } from "lucide-react";
import UrbanRiskMap from "../components/map/UrbanRiskMap";
import Modal from "../components/common/Modal";
import VideoFeedBox from "../components/video/VideoFeedBox";
import { riskMarkersData, camerasData, getCameraVideoSrc } from "../data/mockData";

export default function RiskMap({
  selectedCorridorId = "all",
  onSelectCorridor,
  incidents = [],
}) {
  const [riskFilter, setRiskFilter] = useState("all");
  const [layers, setLayers] = useState({
    network: true,
    heatmap: true,
    cameras: true,
    vehicles: true,
  });
  const [inspectedCam, setInspectedCam] = useState(null);

  const visibleMarkers = riskMarkersData.filter((m) => {
    if (riskFilter === "all") return true;
    return m.riskColor === riskFilter;
  });

  const selectedZone =
    visibleMarkers.find((z) => z.id === selectedCorridorId) ||
    riskMarkersData.find((z) => z.id === selectedCorridorId) ||
    visibleMarkers[0] ||
    riskMarkersData[0];

  const currentIdx = Math.max(
    0,
    visibleMarkers.findIndex((z) => z.id === selectedZone.id)
  );

  const handleStepCheckpoint = (delta) => {
    if (visibleMarkers.length === 0 || !onSelectCorridor) return;
    const nextIdx = (currentIdx + delta + visibleMarkers.length) % visibleMarkers.length;
    onSelectCorridor(visibleMarkers[nextIdx].id);
  };

  const focusCoords =
    selectedCorridorId !== "all"
      ? riskMarkersData.find((z) => z.id === selectedCorridorId)?.coordinates || null
      : null;

  const zoneIncidentsCount = incidents.filter(
    (inc) => inc.camera.toLowerCase() === (selectedZone.camera || "").toLowerCase()
  ).length;

  const openCameraByName = (cameraName) => {
    const cam =
      camerasData.find((c) => c.name.toLowerCase() === (cameraName || "").toLowerCase()) ||
      camerasData[0];
    setInspectedCam(cam);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 min-w-0 bg-[#F7F8F7] overflow-hidden">
      {/* Large Geospatial Map Workspace */}
      <div className="relative flex-1 min-h-[540px] bg-[#111820] overflow-hidden">
        <UrbanRiskMap
          markers={visibleMarkers}
          selectedZone={selectedZone}
          onSelectZone={(zone) => onSelectCorridor && onSelectCorridor(zone.id)}
          onInspectCamera={openCameraByName}
          layers={layers}
          focusCoords={focusCoords}
        />

        {/* Top-Left Map Controls */}
        <div className="absolute top-4 left-4 z-[420] flex flex-wrap items-center gap-2 max-w-[calc(100%-2rem)]">
          <div className="bg-white border border-[#E8EBEA] rounded-md p-1 shadow-md flex items-center gap-1 text-xs">
            {[
              { id: "all", label: `All (${riskMarkersData.length})` },
              { id: "red", label: "Critical" },
              { id: "yellow", label: "Warning" },
              { id: "green", label: "Safe" },
            ].map((tab) => (
              <button
                type="button"
                key={tab.id}
                onClick={() => setRiskFilter(tab.id)}
                className={`px-2.5 py-1 rounded font-medium transition ${
                  riskFilter === tab.id
                    ? "bg-[#15966B] text-white"
                    : "text-[#737D87] hover:text-[#111820]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setLayers((prev) => ({ ...prev, heatmap: !prev.heatmap }))}
            className={`px-3 py-1.5 rounded-md border text-xs font-medium shadow-md inline-flex items-center gap-1.5 transition ${
              layers.heatmap
                ? "bg-white text-[#15966B] border-[#15966B]/40"
                : "bg-white text-[#737D87] border-[#E8EBEA]"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Heatmap</span>
          </button>

          <button
            type="button"
            onClick={() => setLayers((prev) => ({ ...prev, network: !prev.network }))}
            className={`px-3 py-1.5 rounded-md border text-xs font-medium shadow-md transition ${
              layers.network
                ? "bg-white text-[#3B82F6] border-[#3B82F6]/30"
                : "bg-white text-[#737D87] border-[#E8EBEA]"
            }`}
          >
            Road Network
          </button>
        </div>

        {/* Right Zone Intelligence Panel */}
        <div className="hidden md:block absolute top-4 right-4 z-[420] w-80 bg-white border border-[#E8EBEA] rounded-lg shadow-lg overflow-hidden">
          <div className="bg-[#17212B] text-white p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono-tech uppercase tracking-wider text-[#15966B] font-semibold">
                Zone Intelligence · Sample
              </span>
              <span
                className="text-[10px] font-mono-tech font-bold px-2 py-0.5 rounded"
                style={{
                  backgroundColor:
                    selectedZone.riskColor === "red"
                      ? "rgba(229,72,77,0.22)"
                      : selectedZone.riskColor === "yellow"
                      ? "rgba(230,162,60,0.22)"
                      : "rgba(21,150,107,0.22)",
                  color:
                    selectedZone.riskColor === "red"
                      ? "#FCA5A5"
                      : selectedZone.riskColor === "yellow"
                      ? "#FCD34D"
                      : "#6EE7B7",
                }}
              >
                {selectedZone.riskLevel.toUpperCase()}
              </span>
            </div>
            <h2 className="text-base font-bold text-white">{selectedZone.name}</h2>
            <p className="text-xs text-slate-300 font-mono-tech">
              {selectedZone.roadType} · {selectedZone.camera}
            </p>
          </div>

          <div className="p-4 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded bg-[#F7F8F7] border border-[#E8EBEA]">
                <span className="text-[#737D87] block text-[10px]">Sample Flow</span>
                <span className="font-mono-tech font-bold text-[#111820]">
                  {selectedZone.hourlyDensity}
                </span>
              </div>
              <div className="p-2.5 rounded bg-[#F7F8F7] border border-[#E8EBEA]">
                <span className="text-[#737D87] block text-[10px]">Posted Limit</span>
                <span className="font-mono-tech font-bold text-[#111820]">
                  {selectedZone.speedLimit}
                </span>
              </div>
            </div>

            <div className="p-2.5 rounded bg-[#F7F8F7] border border-[#E8EBEA] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[#737D87] block text-[10px]">Latest Detected Trigger</span>
                <span className="font-semibold text-[#111820] mt-0.5 block truncate">
                  {selectedZone.lastDetectedEvent}
                </span>
              </div>
              <span className="text-[11px] font-mono-tech font-semibold text-[#737D87] shrink-0">
                {zoneIncidentsCount} logged
              </span>
            </div>

            <button
              type="button"
              onClick={() => openCameraByName(selectedZone.camera)}
              className="w-full py-2 px-3 rounded-md bg-[#15966B] hover:bg-[#117a57] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Inspect Sample Camera Feed</span>
            </button>
          </div>
        </div>
      </div>

      {/* Non-Overflowing Checkpoint Selector Strip with Previous / Next Controls */}
      <div className="bg-white border-t border-[#E8EBEA] px-4 sm:px-6 py-2.5 min-w-0 w-full overflow-hidden">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1 shrink-0">
            <MapPin className="w-3.5 h-3.5 text-[#15966B]" />
            <span className="hidden sm:inline text-[11px] font-semibold text-[#737D87] mr-1">
              Checkpoints
            </span>
            <button
              type="button"
              onClick={() => handleStepCheckpoint(-1)}
              aria-label="Previous checkpoint"
              className="p-1 rounded border border-[#E8EBEA] bg-[#F7F8F7] hover:bg-[#E8EBEA]/60 text-[#111820] transition"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleStepCheckpoint(1)}
              aria-label="Next checkpoint"
              className="p-1 rounded border border-[#E8EBEA] bg-[#F7F8F7] hover:bg-[#E8EBEA]/60 text-[#111820] transition"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 min-w-0 flex items-center gap-2 overflow-x-auto py-0.5">
            {visibleMarkers.map((zone) => {
              const active = zone.id === selectedZone.id;
              return (
                <button
                  type="button"
                  key={zone.id}
                  onClick={() => onSelectCorridor && onSelectCorridor(zone.id)}
                  className={`px-3 py-1.5 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-2 transition ${
                    active
                      ? "bg-[#15966B]/10 border-[#15966B] text-[#111820] font-semibold"
                      : "bg-[#F7F8F7] border-[#E8EBEA] text-[#737D87] hover:text-[#111820]"
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor:
                        zone.riskColor === "red"
                          ? "#E5484D"
                          : zone.riskColor === "yellow"
                          ? "#E6A23C"
                          : "#15966B",
                    }}
                  />
                  <span>{zone.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Camera Inspection Modal */}
      {inspectedCam && (
        <Modal
          isOpen={!!inspectedCam}
          onClose={() => setInspectedCam(null)}
          title={`${inspectedCam.id.toUpperCase()} — ${inspectedCam.label}`}
          subtitle={`${inspectedCam.location} · Associated with ${selectedZone.name}`}
        >
          <div className="space-y-4">
            <div className="rounded-md overflow-hidden border border-[#E8EBEA] bg-[#111820] aspect-video flex items-center justify-center">
              <VideoFeedBox
                src={getCameraVideoSrc(inspectedCam.id)}
                label={`${inspectedCam.name} — ${inspectedCam.label}`}
                streamType={inspectedCam.streamType}
                allowedDirection={inspectedCam.allowedDirection}
                activeVehicles={inspectedCam.activeVehicles}
                controls
              />
            </div>
            <div className="text-xs text-[#737D87] flex justify-between font-mono-tech">
              <span>Illustrative Sample Optical Feed</span>
              <span className="text-[#15966B] font-bold">DEMO · {inspectedCam.fps} FPS</span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
