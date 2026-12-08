import React from "react";
import { Maximize2, AlertTriangle, ShieldAlert, CheckCircle2, Eye, Compass } from "lucide-react";
import { getCameraVideoSrc } from "../../data/mockData";
import VideoFeedBox from "./VideoFeedBox";

export default function CameraCard({ camera, onClick, onSpotlight, onReview }) {
  const hasEvents = camera.activeEventsCount > 0;
  const isCritical =
    hasEvents &&
    (camera.latestEvent.toLowerCase().includes("wrong") ||
      camera.latestEvent.toLowerCase().includes("pothole") ||
      camera.latestEvent.toLowerCase().includes("water") ||
      camera.latestEvent.toLowerCase().includes("overspeed") ||
      camera.activeEventsCount >= 2);

  const videoSrc = getCameraVideoSrc(camera.id);
  const camCode = camera.id.toUpperCase();
  const shortLocation = camera.location.split("(")[0].trim();

  return (
    <article className="bg-white rounded-md border border-[#E8EBEA] overflow-hidden flex flex-col">
      {/* Dark Header (#17212B) */}
      <div className="px-3.5 py-2.5 bg-[#17212B] text-white border-b border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{
              backgroundColor: isCritical ? "#E5484D" : hasEvents ? "#E6A23C" : "#15966B",
            }}
          />
          <span className="text-xs font-mono-tech font-bold text-white shrink-0">
            {camCode}
          </span>
          <span className="text-slate-500 text-xs">·</span>
          <span className="text-xs font-medium text-slate-200 truncate">
            {camera.label}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] font-mono-tech text-slate-300 bg-white/10 px-1.5 py-0.5 rounded">
            SAMPLE
          </span>

          {hasEvents ? (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono-tech font-semibold ${
                isCritical
                  ? "bg-[#E5484D]/20 text-rose-200"
                  : "bg-[#E6A23C]/20 text-amber-200"
              }`}
            >
              {isCritical ? (
                <ShieldAlert className="w-3 h-3 text-[#E5484D]" />
              ) : (
                <AlertTriangle className="w-3 h-3 text-[#E6A23C]" />
              )}
              <span>
                {camera.activeEventsCount} {camera.activeEventsCount > 1 ? "Alerts" : "Alert"}
              </span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono-tech font-semibold bg-[#15966B]/20 text-emerald-300">
              <CheckCircle2 className="w-3 h-3" />
              <span>Clear</span>
            </span>
          )}

          <button
            type="button"
            onClick={onClick}
            title={`Fullscreen inspect ${camera.name}`}
            aria-label={`Fullscreen inspect ${camera.name}`}
            className="p-1 rounded text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Video Surface (#111820) */}
      <div
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (onClick) onClick();
          }
        }}
        className="relative aspect-video w-full bg-[#111820] overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#15966B]"
      >
        <VideoFeedBox
          src={videoSrc}
          label={`${camera.name} — ${camera.label}`}
          streamType={camera.streamType}
          allowedDirection={camera.allowedDirection}
          activeVehicles={camera.activeVehicles}
        />

        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
          <span className="bg-[#111820]/85 text-slate-200 text-[10px] font-mono-tech px-2 py-0.5 rounded border border-white/10">
            {camera.streamType || "YOLOv8 + ByteTrack"}
          </span>
          <span className="bg-[#111820]/85 text-slate-300 text-[10px] font-mono-tech px-2 py-0.5 rounded border border-white/10">
            {camera.fps} FPS · DEMO
          </span>
        </div>

        {hasEvents ? (
          <div
            className={`absolute bottom-2.5 left-2.5 right-2.5 px-2.5 py-1.5 rounded border text-[11px] font-mono-tech flex items-center justify-between gap-2 pointer-events-none ${
              isCritical
                ? "bg-[#111820]/90 border-[#E5484D]/60 text-rose-100"
                : "bg-[#111820]/90 border-[#E6A23C]/60 text-amber-100"
            }`}
          >
            <span className="font-semibold truncate">{camera.latestEvent}</span>
            <span
              className="text-[10px] uppercase font-bold shrink-0"
              style={{ color: isCritical ? "#E5484D" : "#E6A23C" }}
            >
              {isCritical ? "Critical" : "Warning"}
            </span>
          </div>
        ) : (
          <div className="absolute bottom-2.5 left-2.5 bg-[#111820]/85 text-slate-200 text-[10px] font-mono-tech px-2 py-0.5 rounded border border-white/10 pointer-events-none">
            Flow: {camera.allowedDirection}
          </div>
        )}
      </div>

      {/* Bottom Telemetry & Action Bar */}
      <div className="px-3.5 py-2.5 bg-white border-t border-[#E8EBEA] flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0 flex-1 text-[#737D87]">
          <span className="font-mono-tech font-semibold text-[#111820] shrink-0">
            {camera.activeVehicles} tracked
          </span>
          <span className="text-slate-300 shrink-0">·</span>
          <span className="inline-flex items-center gap-1 text-[11px] font-mono-tech shrink-0">
            <Compass className="w-3 h-3 text-[#3B82F6]" />
            {camera.allowedDirection.split(" ")[0]}
          </span>
          <span className="text-slate-300 hidden xl:inline shrink-0">·</span>
          <span className="truncate text-[11px] hidden xl:inline min-w-0" title={camera.location}>
            {shortLocation}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onReview && hasEvents && (
            <button
              type="button"
              onClick={onReview}
              className="text-[11px] font-semibold text-[#E5484D] hover:underline px-1.5 py-0.5"
            >
              Review
            </button>
          )}
          {onSpotlight && (
            <button
              type="button"
              onClick={onSpotlight}
              className="text-[11px] font-medium text-[#737D87] hover:text-[#111820] px-1.5 py-0.5 rounded hover:bg-[#F7F8F7] transition"
            >
              Spotlight
            </button>
          )}
          <button
            type="button"
            onClick={onClick}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15966B] hover:underline"
          >
            <Eye className="w-3 h-3" />
            <span>Inspect</span>
          </button>
        </div>
      </div>
    </article>
  );
}
