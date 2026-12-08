import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Layers,
  ShieldAlert,
  Eye,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  Video,
  ArrowUpRight,
} from "lucide-react";
import UrbanRiskMap from "../components/map/UrbanRiskMap";
import CameraCard from "../components/video/CameraCard";
import VideoPanel from "../components/video/VideoPanel";
import VideoFeedBox from "../components/video/VideoFeedBox";
import IncidentDrawer from "../components/events/IncidentDrawer";
import Modal from "../components/common/Modal";
import {
  systemMeta,
  riskMarkersData,
  camerasData,
  getCameraVideoSrc,
} from "../data/mockData";

export default function CommandCenter({
  selectedCorridorId = "all",
  onSelectCorridor,
  incidents = [],
  onUpdateIncidentStatus,
}) {
  const { summaryMetrics } = systemMeta;

  const [riskFilter, setRiskFilter] = useState("all");
  const [layers, setLayers] = useState({
    network: true,
    heatmap: true,
    cameras: true,
    vehicles: true,
  });

  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [mobileSheet, setMobileSheet] = useState(null);

  const [showMatrixSection, setShowMatrixSection] = useState(false);
  const [spotlightCam, setSpotlightCam] = useState(null);
  const [modalCamera, setModalCamera] = useState(null);
  const [selectedIncidentId, setSelectedIncidentId] = useState(null);

  const selectedIncident =
    incidents.find((item) => item.id === selectedIncidentId) || null;

  const selectedZone =
    riskMarkersData.find((z) => z.id === selectedCorridorId) || riskMarkersData[0];

  const focusCoords =
    selectedCorridorId !== "all"
      ? riskMarkersData.find((z) => z.id === selectedCorridorId)?.coordinates || null
      : null;

  const visibleMarkers = riskMarkersData.filter((m) => {
    if (riskFilter === "all") return true;
    return m.riskColor === riskFilter;
  });

  const priorityAlerts = incidents.filter((i) => i.status !== "Resolved").slice(0, 4);

  const openCameraByName = (cameraName) => {
    const cam =
      camerasData.find((c) => c.name.toLowerCase() === (cameraName || "").toLowerCase()) ||
      camerasData[0];
    setModalCamera(cam);
  };

  const toggleLayer = (key) => setLayers((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F7F8F7]">
      {/* MAP-FIRST WORKSPACE */}
      <div className="relative flex-1 min-h-[520px] lg:min-h-[600px] bg-[#111820] overflow-hidden">
        <UrbanRiskMap
          markers={visibleMarkers}
          selectedZone={selectedZone}
          onSelectZone={(zone) => onSelectCorridor && onSelectCorridor(zone.id)}
          onInspectCamera={openCameraByName}
          layers={layers}
          focusCoords={focusCoords}
        />

        {/* Mobile Bottom Sheet Triggers */}
        <div className="md:hidden absolute top-3 left-3 right-3 z-[420] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setMobileSheet((s) => (s === "controls" ? null : "controls"))}
            className="px-3 py-2 rounded-md bg-white border border-[#E8EBEA] text-xs font-semibold text-[#111820] shadow-md flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#15966B]" />
            <span>Layers &amp; Filters</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileSheet((s) => (s === "alerts" ? null : "alerts"))}
            className="px-3 py-2 rounded-md bg-white border border-[#E8EBEA] text-xs font-semibold text-[#111820] shadow-md flex items-center gap-1.5"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-[#E5484D]" />
            <span>Zone &amp; Alerts ({priorityAlerts.length})</span>
          </button>
        </div>

        {/* FLOATING LEFT PANEL (Desktop) */}
        <div className="hidden md:block absolute top-4 left-4 z-[420]">
          {leftPanelOpen ? (
            <div className="w-64 bg-white border border-[#E8EBEA] rounded-lg shadow-lg overflow-hidden">
              <div className="px-3.5 py-2.5 border-b border-[#E8EBEA] flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#111820]">
                  <Layers className="w-3.5 h-3.5 text-[#15966B]" />
                  <span>Corridor &amp; Layers</span>
                </div>
                <button
                  type="button"
                  onClick={() => setLeftPanelOpen(false)}
                  aria-label="Collapse layers panel"
                  className="p-1 rounded text-[#737D87] hover:text-[#111820] hover:bg-[#F7F8F7]"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-3.5 space-y-4 text-xs">
                <div className="space-y-1.5">
                  <label
                    htmlFor="left-corridor"
                    className="text-[10px] font-semibold uppercase tracking-wider text-[#737D87]"
                  >
                    Corridor Focus
                  </label>
                  <select
                    id="left-corridor"
                    value={selectedCorridorId}
                    onChange={(e) => onSelectCorridor && onSelectCorridor(e.target.value)}
                    className="w-full bg-[#F7F8F7] border border-[#E8EBEA] rounded-md px-2.5 py-1.5 text-xs font-medium text-[#111820] focus:outline-none focus:border-[#15966B]"
                  >
                    <option value="all">All Sample Sectors</option>
                    {riskMarkersData.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#737D87]">
                    Risk Severity Filter
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: "all", label: "All Zones" },
                      { id: "red", label: "Critical" },
                      { id: "yellow", label: "Warning" },
                      { id: "green", label: "Safe" },
                    ].map((f) => (
                      <button
                        type="button"
                        key={f.id}
                        onClick={() => setRiskFilter(f.id)}
                        className={`px-2.5 py-1.5 rounded text-[11px] font-medium border transition ${
                          riskFilter === f.id
                            ? "bg-[#15966B]/10 text-[#15966B] border-[#15966B]/40 font-semibold"
                            : "bg-white text-[#737D87] border-[#E8EBEA] hover:text-[#111820]"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[#E8EBEA]">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#737D87]">
                    Map Overlays
                  </div>
                  {[
                    { key: "network", label: "Road Network" },
                    { key: "heatmap", label: "Risk Heatmap" },
                    { key: "cameras", label: "Camera Nodes" },
                    { key: "vehicles", label: "Sample Vehicles" },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between py-1 cursor-pointer select-none"
                    >
                      <span className="text-xs text-[#111820]">{item.label}</span>
                      <input
                        type="checkbox"
                        checked={layers[item.key]}
                        onChange={() => toggleLayer(item.key)}
                        className="accent-[#15966B] w-3.5 h-3.5 rounded"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setLeftPanelOpen(true)}
              className="bg-white border border-[#E8EBEA] rounded-md px-3 py-2 text-xs font-semibold text-[#111820] shadow-md flex items-center gap-1.5 hover:bg-[#F7F8F7]"
            >
              <Layers className="w-3.5 h-3.5 text-[#15966B]" />
              <span>Layers</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#737D87]" />
            </button>
          )}
        </div>

        {/* FLOATING RIGHT PANEL (Desktop) */}
        <div className="hidden md:block absolute top-4 right-4 z-[420]">
          {rightPanelOpen ? (
            <div className="w-80 bg-white border border-[#E8EBEA] rounded-lg shadow-lg overflow-hidden">
              <div className="bg-[#17212B] text-white p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono-tech uppercase tracking-wider text-[#15966B] font-semibold">
                    Selected Zone · Sample
                  </span>
                  <button
                    type="button"
                    onClick={() => setRightPanelOpen(false)}
                    aria-label="Collapse alerts panel"
                    className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-white truncate">{selectedZone.name}</h2>
                    <p className="text-[11px] text-slate-300 truncate">
                      {selectedZone.roadType} · {selectedZone.camera}
                    </p>
                  </div>
                  <span
                    className="text-[10px] font-mono-tech font-bold px-2 py-0.5 rounded shrink-0"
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

                <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[11px]">
                  <span className="text-slate-300 font-mono-tech">
                    {selectedZone.hourlyDensity} · {selectedZone.speedLimit}
                  </span>
                  <button
                    type="button"
                    onClick={() => openCameraByName(selectedZone.camera)}
                    className="inline-flex items-center gap-1 font-semibold text-[#15966B] hover:text-emerald-300"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Inspect Feed</span>
                  </button>
                </div>
              </div>

              <div className="p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737D87]">
                    Priority Incidents (Sample)
                  </span>
                  <Link
                    to="/incidents"
                    className="text-[11px] font-semibold text-[#15966B] hover:underline"
                  >
                    View all →
                  </Link>
                </div>

                <div className="divide-y divide-[#E8EBEA] max-h-56 overflow-y-auto">
                  {priorityAlerts.length === 0 ? (
                    <div className="py-4 text-center text-xs text-[#737D87]">
                      All sample incidents resolved.
                    </div>
                  ) : (
                    priorityAlerts.map((evt) => {
                      const isCrit = evt.severity === "High";
                      return (
                        <div key={evt.id} className="py-2 flex items-center justify-between gap-2.5">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: isCrit ? "#E5484D" : "#E6A23C" }}
                              />
                              <span className="text-xs font-semibold text-[#111820] truncate">
                                {evt.event}
                              </span>
                            </div>
                            <div className="text-[10px] font-mono-tech text-[#737D87] truncate pl-3.5">
                              {evt.camera} · {evt.location} · {evt.time}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedIncidentId(evt.id)}
                            className="px-2 py-1 rounded text-[11px] font-semibold text-[#111820] bg-[#F7F8F7] hover:bg-[#E8EBEA] border border-[#E8EBEA] shrink-0 transition"
                          >
                            Review
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setRightPanelOpen(true)}
              className="bg-white border border-[#E8EBEA] rounded-md px-3 py-2 text-xs font-semibold text-[#111820] shadow-md flex items-center gap-1.5 hover:bg-[#F7F8F7]"
            >
              <ChevronLeft className="w-3.5 h-3.5 text-[#737D87]" />
              <ShieldAlert className="w-3.5 h-3.5 text-[#E5484D]" />
              <span>Risk &amp; Alerts</span>
            </button>
          )}
        </div>

        {/* MOBILE BOTTOM SHEET OVERLAY */}
        {mobileSheet && (
          <div className="md:hidden absolute inset-x-3 bottom-3 z-[430] bg-white border border-[#E8EBEA] rounded-lg shadow-xl p-4 max-h-[65%] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#E8EBEA]">
              <span className="text-xs font-bold text-[#111820]">
                {mobileSheet === "controls" ? "Corridor & Map Layers" : `${selectedZone.name} · Alerts`}
              </span>
              <button
                type="button"
                onClick={() => setMobileSheet(null)}
                className="text-xs font-semibold text-[#737D87]"
              >
                Close
              </button>
            </div>

            {mobileSheet === "controls" ? (
              <div className="space-y-3 text-xs">
                <select
                  value={selectedCorridorId}
                  onChange={(e) => onSelectCorridor && onSelectCorridor(e.target.value)}
                  className="w-full bg-[#F7F8F7] border border-[#E8EBEA] rounded-md px-2.5 py-2 text-xs"
                >
                  <option value="all">All Sample Sectors</option>
                  {riskMarkersData.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { id: "all", label: "All" },
                    { id: "red", label: "Critical" },
                    { id: "yellow", label: "Warn" },
                    { id: "green", label: "Safe" },
                  ].map((f) => (
                    <button
                      type="button"
                      key={f.id}
                      onClick={() => setRiskFilter(f.id)}
                      className={`py-1.5 rounded border text-[11px] font-medium ${
                        riskFilter === f.id
                          ? "bg-[#15966B]/10 text-[#15966B] border-[#15966B]/40"
                          : "border-[#E8EBEA] text-[#737D87]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#737D87]">{selectedZone.lastDetectedEvent}</span>
                  <button
                    type="button"
                    onClick={() => openCameraByName(selectedZone.camera)}
                    className="font-semibold text-[#15966B]"
                  >
                    Inspect Feed →
                  </button>
                </div>
                <div className="divide-y divide-[#E8EBEA]">
                  {priorityAlerts.map((evt) => (
                    <div key={evt.id} className="py-2 flex items-center justify-between gap-2">
                      <span className="font-medium text-[#111820] truncate">{evt.event}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedIncidentId(evt.id)}
                        className="px-2 py-1 rounded bg-[#F7F8F7] border border-[#E8EBEA] text-[11px] font-semibold"
                      >
                        Review
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* BOTTOM COMPACT KPI STRIP */}
      <div className="bg-white border-t border-[#E8EBEA] px-4 sm:px-6 py-3.5">
        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E8EBEA] flex-1">
            <div className="py-1 sm:pr-5">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono-tech text-[#111820]">
                  {summaryMetrics.vehiclesMonitored}
                </span>
                <span className="text-[11px] font-mono-tech text-[#15966B]">sample</span>
              </div>
              <div className="text-xs text-[#737D87]">Tracked Objects</div>
            </div>

            <div className="py-1 sm:px-5">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono-tech text-[#E5484D]">
                  {summaryMetrics.activeEvents}
                </span>
                <span className="text-[11px] font-mono-tech text-[#E5484D]">2 critical</span>
              </div>
              <div className="text-xs text-[#737D87]">Flagged Risk Events</div>
            </div>

            <div className="py-1 sm:px-5">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono-tech text-[#111820]">
                  {summaryMetrics.highRiskIncidents}
                </span>
                <span className="text-[11px] font-mono-tech text-[#E6A23C]">priority</span>
              </div>
              <div className="text-xs text-[#737D87]">Triage Queue</div>
            </div>

            <div className="py-1 sm:pl-5">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono-tech text-[#111820]">
                  {summaryMetrics.camerasOnline}/{summaryMetrics.totalCameras}
                </span>
                <span className="text-[11px] font-mono-tech text-[#15966B]">demo ready</span>
              </div>
              <div className="text-xs text-[#737D87]">Active Sample Channels</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowMatrixSection((v) => !v)}
              className="px-3.5 py-2 rounded-md border border-[#E8EBEA] bg-[#F7F8F7] hover:bg-[#E8EBEA]/60 text-xs font-semibold text-[#111820] inline-flex items-center gap-1.5 transition"
            >
              <Video className="w-3.5 h-3.5 text-[#15966B]" />
              <span>{showMatrixSection ? "Hide CCTV Matrix" : "Show CCTV Matrix"}</span>
            </button>

            <Link
              to="/monitoring"
              className="px-3.5 py-2 rounded-md bg-[#111820] hover:bg-[#17212B] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
            >
              <span>Full CCTV Matrix</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* EXPANDABLE CCTV MATRIX SECTION */}
      {showMatrixSection && (
        <section className="border-t border-[#E8EBEA] bg-[#F7F8F7] p-4 sm:p-6">
          <div className="max-w-[1440px] mx-auto space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#111820]">
                  CCTV Monitoring Matrix (Sample Feeds)
                </h2>
                <p className="text-xs text-[#737D87]">
                  Computer vision prototype clips across wrong-side, blockage, tracking, and hazard detection.
                </p>
              </div>
              {spotlightCam && (
                <button
                  type="button"
                  onClick={() => setSpotlightCam(null)}
                  className="text-xs font-semibold text-[#15966B] hover:underline"
                >
                  Back to 2-Column Grid
                </button>
              )}
            </div>

            {spotlightCam ? (
              <VideoPanel
                cameraName={spotlightCam.name}
                location={spotlightCam.location}
                activeVehicles={spotlightCam.activeVehicles}
                fps={spotlightCam.fps}
                resolution={spotlightCam.resolution}
                videoSrc={getCameraVideoSrc(spotlightCam.id)}
                alertBadge={spotlightCam.latestEvent}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {camerasData.slice(0, 4).map((camera) => (
                  <CameraCard
                    key={camera.id}
                    camera={camera}
                    onClick={() => setModalCamera(camera)}
                    onSpotlight={() => setSpotlightCam(camera)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Camera Inspection Modal */}
      {modalCamera && (
        <Modal
          isOpen={!!modalCamera}
          onClose={() => setModalCamera(null)}
          title={`${modalCamera.id.toUpperCase()} — ${modalCamera.label}`}
          subtitle={`${modalCamera.location} · ${modalCamera.resolution} · ${modalCamera.fps} FPS`}
        >
          <div className="space-y-4">
            <div className="rounded-md overflow-hidden border border-[#E8EBEA] bg-[#111820] aspect-video flex items-center justify-center">
              <VideoFeedBox
                src={getCameraVideoSrc(modalCamera.id)}
                label={`${modalCamera.name} — ${modalCamera.label}`}
                streamType={modalCamera.streamType}
                allowedDirection={modalCamera.allowedDirection}
                activeVehicles={modalCamera.activeVehicles}
                controls
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded bg-[#F7F8F7] border border-[#E8EBEA]">
                <span className="text-[#737D87] block text-[11px]">Feed Mode</span>
                <span className="font-bold text-[#15966B] font-mono-tech mt-0.5 block">SAMPLE CLIP</span>
              </div>
              <div className="p-3 rounded bg-[#F7F8F7] border border-[#E8EBEA]">
                <span className="text-[#737D87] block text-[11px]">Tracked Objects</span>
                <span className="font-bold text-[#111820] font-mono-tech mt-0.5 block">
                  {modalCamera.activeVehicles}
                </span>
              </div>
              <div className="p-3 rounded bg-[#F7F8F7] border border-[#E8EBEA]">
                <span className="text-[#737D87] block text-[11px]">Allowed Flow</span>
                <span className="font-bold text-[#111820] font-mono-tech mt-0.5 block">
                  {modalCamera.allowedDirection}
                </span>
              </div>
              <div className="p-3 rounded bg-[#F7F8F7] border border-[#E8EBEA]">
                <span className="text-[#737D87] block text-[11px]">Sample Alerts</span>
                <span className="font-bold text-[#E5484D] font-mono-tech mt-0.5 block">
                  {modalCamera.activeEventsCount}
                </span>
              </div>
            </div>
          </div>
        </Modal>
      )}

      <IncidentDrawer
        incident={selectedIncident}
        isOpen={!!selectedIncident}
        onClose={() => setSelectedIncidentId(null)}
        onUpdateStatus={onUpdateIncidentStatus}
      />
    </div>
  );
}
