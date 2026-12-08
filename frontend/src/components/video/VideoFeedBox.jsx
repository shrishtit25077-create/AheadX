import React, { useState, useRef } from "react";
import { Video, ShieldAlert, Activity } from "lucide-react";

/**
 * Renders a video stream with a clean schematic fallback when local MP4 assets
 * are not hosted (e.g., on static cloud builds where large video files are excluded).
 */
export default function VideoFeedBox({
  src,
  label,
  streamType,
  allowedDirection,
  activeVehicles,
  className = "w-full h-full object-cover",
  controls = false,
  muted = true,
  autoPlay = true,
  loop = true,
  videoRef: externalRef,
  onTimeUpdate,
  onLoadedMetadata,
}) {
  const internalRef = useRef(null);
  const ref = externalRef || internalRef;
  const [failedSrc, setFailedSrc] = useState(null);
  const hasError = !src || failedSrc === src;

  if (hasError) {
    return (
      <div className="w-full h-full bg-slate-900 text-slate-200 flex flex-col items-center justify-center p-5 text-center relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative z-10 flex flex-col items-center max-w-xs space-y-2">
          <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-blue-400">
            <Video className="w-5 h-5" />
          </div>
          <div className="text-xs font-semibold text-white">
            {label || "Optical Simulation Stream"}
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Illustrative CV clip available in local repository (`data/output/`).
            {streamType ? ` Pipeline: ${streamType}.` : ""}
          </p>
          {(allowedDirection || activeVehicles !== undefined) && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-[10px] font-mono-tech text-slate-300">
              {activeVehicles !== undefined && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                  <Activity className="w-3 h-3 text-blue-400" />
                  {activeVehicles} tracked
                </span>
              )}
              {allowedDirection && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                  <ShieldAlert className="w-3 h-3 text-amber-400" />
                  {allowedDirection}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <video
      ref={ref}
      src={src}
      controls={controls}
      muted={muted}
      autoPlay={autoPlay}
      loop={loop}
      playsInline
      onError={() => setFailedSrc(src)}
      onTimeUpdate={onTimeUpdate}
      onLoadedMetadata={onLoadedMetadata}
      className={className}
    />
  );
}
