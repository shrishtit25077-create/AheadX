import React, { useState } from "react";
import CameraCard from "../components/video/CameraCard";
import VideoPanel from "../components/video/VideoPanel";
import Modal from "../components/common/Modal";
import VideoFeedBox from "../components/video/VideoFeedBox";
import IncidentDrawer from "../components/events/IncidentDrawer";
import { camerasData, allIncidents, getCameraVideoSrc } from "../data/mockData";
import { Search, ArrowLeft } from "lucide-react";

export default function LiveMonitoring() {
  const [selectedCamera, setSelectedCamera] = useState(null);
  const [spotlightCam, setSpotlightCam] = useState(null);
  const [reviewIncident, setReviewIncident] = useState(null);
  const [filterMode, setFilterMode] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const isHighwaySector = (cam) =>
    cam.label.toLowerCase().includes("highway") ||
    cam.label.toLowerCase().includes("overpass") ||
    cam.label.toLowerCase().includes("expressway");

  const filteredCameras = camerasData.filter((cam) => {
    if (filterMode === "alerts" && cam.activeEventsCount === 0) return false;
    if (filterMode === "highway" && !isHighwaySector(cam)) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = cam.name.toLowerCase().includes(q);
      const matchLabel = cam.label.toLowerCase().includes(q);
      const matchLoc = cam.location.toLowerCase().includes(q);
      if (!matchName && !matchLabel && !matchLoc) return false;
    }
    return true;
  });

  const filterTabs = [
    { id: "all", label: "All Cameras", count: camerasData.length },
    {
      id: "alerts",
      label: "With Alerts",
      count: camerasData.filter((c) => c.activeEventsCount > 0).length,
    },
    {
      id: "highway",
      label: "Highway Sector",
      count: camerasData.filter(isHighwaySector).length,
    },
  ];

  const handleReviewCamera = (cam) => {
    const match =
      allIncidents.find((inc) => inc.camera.toLowerCase() === cam.name.toLowerCase()) ||
      allIncidents[0];
    setReviewIncident(match);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Clean Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#E8EBEA]">
        <div>
          <h2 className="text-xl font-bold text-[#111820] tracking-tight">
            CCTV Monitoring Matrix
          </h2>
          <p className="text-xs text-[#6B7280] mt-1">
            Illustrative computer vision sample clips across wrong-side trajectory, blockage, surface hazards, and optical speed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {spotlightCam && (
            <button
              type="button"
              onClick={() => setSpotlightCam(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E8EBEA] bg-white text-xs font-semibold text-[#111820] hover:bg-[#F7F8F7]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Cameras</span>
            </button>
          )}

          <div className="relative flex-1 sm:flex-initial min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Filter cameras"
              placeholder="Search camera or sector..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-md border border-[#E8EBEA] bg-white text-xs text-[#111820] placeholder-[#6B7280] focus:outline-none focus:border-[#15966B]"
            />
          </div>

          <div className="flex items-center gap-1 bg-white p-1 rounded-md border border-[#E8EBEA] text-xs">
            {filterTabs.map((tab) => (
              <button
                type="button"
                key={tab.id}
                onClick={() => setFilterMode(tab.id)}
                className={`px-2.5 py-1 rounded transition font-medium whitespace-nowrap ${
                  filterMode === tab.id
                    ? "bg-[#15966B] text-white"
                    : "text-[#6B7280] hover:text-[#111820]"
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Spotlight or 2-Column Adaptive Grid */}
      {spotlightCam ? (
        <div className="space-y-4">
          <VideoPanel
            cameraName={spotlightCam.name}
            location={spotlightCam.location}
            activeVehicles={spotlightCam.activeVehicles}
            fps={spotlightCam.fps}
            resolution={spotlightCam.resolution}
            videoSrc={getCameraVideoSrc(spotlightCam.id)}
            alertBadge={spotlightCam.latestEvent}
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {camerasData.map((cam) => (
              <button
                type="button"
                key={cam.id}
                onClick={() => setSpotlightCam(cam)}
                className={`p-2.5 rounded-md border text-left transition ${
                  spotlightCam.id === cam.id
                    ? "bg-[#15966B]/10 border-[#15966B] text-[#111820]"
                    : "bg-white border-[#E8EBEA] text-[#6B7280] hover:text-[#111820]"
                }`}
              >
                <div className="text-[11px] font-mono-tech font-bold">{cam.id.toUpperCase()}</div>
                <div className="text-xs truncate">{cam.label}</div>
              </button>
            ))}
          </div>
        </div>
      ) : filteredCameras.length === 0 ? (
        <div className="bg-white border border-[#E8EBEA] rounded-md p-12 text-center text-sm text-[#6B7280]">
          No sample camera channels match your search or filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredCameras.map((camera) => (
            <CameraCard
              key={camera.id}
              camera={camera}
              onClick={() => setSelectedCamera(camera)}
              onSpotlight={() => setSpotlightCam(camera)}
              onReview={() => handleReviewCamera(camera)}
            />
          ))}
        </div>
      )}

      {/* Fullscreen Modal */}
      {selectedCamera && (
        <Modal
          isOpen={!!selectedCamera}
          onClose={() => setSelectedCamera(null)}
          title={`${selectedCamera.id.toUpperCase()} — ${selectedCamera.label}`}
          subtitle={`${selectedCamera.location} · ${selectedCamera.resolution} · ${selectedCamera.fps} FPS`}
        >
          <div className="space-y-4">
            <div className="relative aspect-video w-full bg-[#101820] rounded-md overflow-hidden border border-[#E8EBEA] flex items-center justify-center">
              <VideoFeedBox
                src={getCameraVideoSrc(selectedCamera.id)}
                label={`${selectedCamera.name} — ${selectedCamera.label}`}
                streamType={selectedCamera.streamType}
                allowedDirection={selectedCamera.allowedDirection}
                activeVehicles={selectedCamera.activeVehicles}
                controls
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded bg-[#F7F8F7] border border-[#E8EBEA]">
                <span className="text-[#6B7280] block text-[11px]">Feed Mode</span>
                <span className="font-bold text-[#15966B] font-mono-tech mt-0.5 block">SAMPLE CLIP</span>
              </div>
              <div className="p-3 rounded bg-[#F7F8F7] border border-[#E8EBEA]">
                <span className="text-[#6B7280] block text-[11px]">Tracked Objects</span>
                <span className="font-bold text-[#111820] font-mono-tech mt-0.5 block">
                  {selectedCamera.activeVehicles}
                </span>
              </div>
              <div className="p-3 rounded bg-[#F7F8F7] border border-[#E8EBEA]">
                <span className="text-[#6B7280] block text-[11px]">Allowed Flow</span>
                <span className="font-bold text-[#111820] font-mono-tech mt-0.5 block">
                  {selectedCamera.allowedDirection}
                </span>
              </div>
              <div className="p-3 rounded bg-[#F7F8F7] border border-[#E8EBEA]">
                <span className="text-[#6B7280] block text-[11px]">Sample Alerts</span>
                <span className="font-bold text-[#DC4545] font-mono-tech mt-0.5 block">
                  {selectedCamera.activeEventsCount}
                </span>
              </div>
            </div>
          </div>
        </Modal>
      )}

      <IncidentDrawer
        incident={reviewIncident}
        isOpen={!!reviewIncident}
        onClose={() => setReviewIncident(null)}
      />
    </div>
  );
}
