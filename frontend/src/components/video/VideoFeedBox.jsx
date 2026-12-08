import React, { useState, useRef } from "react";
import { VideoOff, Activity, Compass } from "lucide-react";

/**
 * Renders an illustrative CV video clip with a loading state and a clean
 * unavailable state when large local MP4 files are not hosted remotely.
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
  const [loadedSrc, setLoadedSrc] = useState(null);

  const hasError = !src || failedSrc === src;
  const isLoading = !hasError && loadedSrc !== src;
  const posterSrc =
    src && src.startsWith("/videos/") && src.endsWith(".mp4")
      ? src.replace("/videos/", "/videos/posters/").replace(".mp4", ".jpg")
      : undefined;

  if (hasError) {
    return (
      <div className="w-full h-full bg-[#111820] text-slate-200 flex flex-col items-center justify-center p-5 text-center relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative z-10 flex flex-col items-center max-w-xs space-y-2">
          <div className="w-9 h-9 rounded-md bg-[#17212B] border border-white/10 flex items-center justify-center text-[#737D87]">
            <VideoOff className="w-4 h-4" />
          </div>
          <div className="text-xs font-semibold text-white">
            {label || "Sample Footage Unavailable"}
          </div>
          <p className="text-[11px] text-[#737D87] leading-relaxed">
            Sample MP4 asset is not hosted in this static build (available locally in `data/output/`).
            {streamType ? ` Pipeline: ${streamType}.` : ""}
          </p>
          {(allowedDirection || activeVehicles !== undefined) && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1 text-[10px] font-mono-tech text-slate-300">
              {activeVehicles !== undefined && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#17212B] border border-white/10">
                  <Activity className="w-3 h-3 text-[#15966B]" />
                  {activeVehicles} sample objects
                </span>
              )}
              {allowedDirection && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#17212B] border border-white/10">
                  <Compass className="w-3 h-3 text-[#3B82F6]" />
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
    <div className="relative w-full h-full bg-[#111820]">
      {isLoading && !posterSrc && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#111820] text-[11px] font-mono-tech text-[#737D87] pointer-events-none z-10">
          Loading sample stream...
        </div>
      )}
      <video
        ref={ref}
        src={src}
        poster={posterSrc}
        preload="auto"
        controls={controls}
        muted={muted}
        autoPlay={autoPlay}
        loop={loop}
        playsInline
        onLoadedData={() => setLoadedSrc(src)}
        onError={() => setFailedSrc(src)}
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={(e) => {
          setLoadedSrc(src);
          if (onLoadedMetadata) onLoadedMetadata(e);
        }}
        className={className}
      />
    </div>
  );
}
