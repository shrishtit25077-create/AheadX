import React from "react";
import { Maximize2, AlertTriangle, ShieldAlert, CheckCircle2, Eye } from "lucide-react";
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
      {/* Minimal Dark Camera Header (#17232D) */}
      <div className="px-3.5 py-2.5 bg-[#17232D] text-white border-b border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{
              backgroundColor: isCritical ? "#DC4545" : hasEvents ? "#E5A13B" : "#15966B",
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
                  ? "bg-[#DC4545]/20 text-rose-200"
                  : "bg-[#E5A13B]/20 text-amber-200"
              }`}
            >
              {isCritical ? (
                <ShieldAlert className="w-3 h-3 text-[#DC4545]" />
              ) : (
                <AlertTriangle className="w-3 h-3 text-[#E5A13B]" />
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

      {/* Dark Video Canvas (#101820) */}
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
        className="relative aspect-video w-full bg-[#101820] overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#15966B]"
      >
        <VideoFeedBox
          src={videoSrc}
          label={`${camera.name} — ${camera.label}`}
          streamType={camera.streamType}
          allowedDirection={camera.allowedDirection}
          activeVehicles={camera.activeVehicles}
        />

        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
          <span className="bg-[#101820]/85 text-slate-200 text-[10px] font-mono-tech px-2 py-0.5 rounded border border-white/10">
            {camera.streamType || "YOLOv8 + ByteTrack"}
          </span>
          <span className="bg-[#101820]/85 text-slate-300 text-[10px] font-mono-tech px-2 py-0.5 rounded border border-white/10">
            {camera.fps} FPS · DEMO
          </span>
        </div>

        {hasEvents ? (
          <div
            className={`absolute bottom-2.5 left-2.5 right-2.5 px-2.5 py-1.5 rounded border text-[11px] font-mono-tech flex items-center justify-between gap-2 pointer-events-none ${
              isCritical
                ? "bg-[#101820]/90 border-[#DC4545]/60 text-rose-100"
                : "bg-[#101820]/90 border-[#E5A13B]/60 text-amber-100"
            }`}
          >
            <span className="font-semibold truncate">{camera.latestEvent}</span>
            <span
              className="text-[10px] uppercase font-bold shrink-0"
              style={{ color: isCritical ? "#DC4545" : "#E5A13B" }}
            >
              {isCritical ? "Critical" : "Warning"}
            </span>
          </div>
        ) : (
          <div className="absolute bottom-2.5 left-2.5 bg-[#101820]/85 text-slate-200 text-[10px] font-mono-tech px-2 py-0.5 rounded border border-white/10 pointer-events-none">
            Flow: {camera.allowedDirection}
          </div>
        )}
      </div>

      {/* Bottom Telemetry Bar */}
      <div className="px-3.5 py-2.5 bg-white border-t border-[#E8EBEA] flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0 text-[#6B7280]">
          <span className="font-mono-tech font-semibold text-[#111820] shrink-0">
            {camera.activeVehicles} tracked
          </span>
          <span className="text-slate-300">·</span>
          <span className="truncate text-[11px]" title={camera.location}>
            {shortLocation}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onReview && hasEvents && (
            <button
              type="button"
              onClick={onReview}
              className="text-[11px] font-semibold text-[#DC4545] hover:underline px-1.5 py-0.5"
            >
              Review
            </button>
          )}
          {onSpotlight && (
            <button
              type="button"
              onClick={onSpotlight}
              className="text-[11px] font-medium text-[#6B7280] hover:text-[#111820] px-1.5 py-0.5 rounded hover:bg-[#F7F8F7] transition"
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
