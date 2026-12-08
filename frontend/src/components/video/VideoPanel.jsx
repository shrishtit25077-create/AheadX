import React, { useState, useRef } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Camera,
  Layers,
  AlertTriangle,
} from "lucide-react";
import VideoFeedBox from "./VideoFeedBox";

export default function VideoPanel({
  cameraName = "Camera 01",
  location = "Highway Junction",
  activeVehicles = 42,
  fps = 24,
  resolution = "1920x1080",
  videoSrc = "/videos/traffic_wrong_side.mp4",
  alertBadge = "POSSIBLE WRONG-SIDE DETECTED",
}) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showHudInfo, setShowHudInfo] = useState(true);
  const [snapshotTaken, setSnapshotTaken] = useState(false);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(() => {});
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleSeek = (e) => {
    if (!videoRef.current || !duration) return;
    const seekTime = (parseFloat(e.target.value) / 100) * duration;
    videoRef.current.currentTime = seekTime;
    setCurrentTime(seekTime);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleSnapshot = () => {
    setSnapshotTaken(true);
    setTimeout(() => setSnapshotTaken(false), 2000);
  };

  const formatTime = (seconds) => {
    if (isNaN(seconds) || seconds < 0) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <div
      ref={containerRef}
      className="bg-white border border-[#E2E8F0] rounded-md overflow-hidden flex flex-col"
    >
      {/* Top Control Bar (#101827) */}
      <div className="px-4 py-2.5 bg-[#101827] text-white border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#2563EB]/20 text-blue-300 border border-blue-400/30 text-[10px] font-semibold font-mono-tech shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
            SPOTLIGHT
          </span>
          <div className="text-xs text-slate-300 truncate">
            <span className="font-bold text-white font-mono-tech">{cameraName}</span>
            <span className="text-slate-500 mx-1.5">·</span>
            <span>{location}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setShowHudInfo(!showHudInfo)}
            className={`px-2.5 py-1 rounded border flex items-center gap-1.5 transition font-medium ${
              showHudInfo
                ? "bg-[#2563EB] text-white border-blue-400"
                : "bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Overlay HUD</span>
          </button>

          <button
            type="button"
            onClick={handleSnapshot}
            className="px-2.5 py-1 rounded border bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500 flex items-center gap-1.5 transition font-medium"
          >
            <Camera className="w-3.5 h-3.5 text-slate-400" />
            <span>{snapshotTaken ? "Frame Captured" : "Snapshot"}</span>
          </button>
        </div>
      </div>

      {/* Monitoring Viewport (#101827) */}
      <div className="relative aspect-video w-full bg-[#101827] flex items-center justify-center overflow-hidden group">
        <VideoFeedBox
          videoRef={videoRef}
          src={videoSrc}
          label={`${cameraName} — ${location}`}
          activeVehicles={activeVehicles}
          muted={isMuted}
          onTimeUpdate={() => {
            if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
          }}
          onLoadedMetadata={() => {
            if (videoRef.current) setDuration(videoRef.current.duration);
          }}
        />

        {showHudInfo && (
          <>
            <div className="hidden sm:block absolute top-3.5 left-3.5 bg-[#101827]/90 border border-white/10 rounded p-2.5 text-white text-[11px] font-mono-tech pointer-events-none space-y-0.5">
              <div className="text-blue-400 font-bold">CV TRACKING · SAMPLE CLIP</div>
              <div className="text-slate-200">
                Vehicles in Frame: <span className="font-bold text-white">{activeVehicles}</span>
              </div>
              <div className="text-slate-400 text-[10px]">
                {fps} FPS · {resolution}
              </div>
            </div>

            {alertBadge && (
              <div className="hidden sm:flex absolute top-3.5 right-3.5 bg-[#101827]/92 border border-[#DC4545]/60 rounded px-3 py-2 text-rose-100 text-xs font-mono-tech items-center gap-2 pointer-events-none">
                <AlertTriangle className="w-4 h-4 text-[#DC4545] shrink-0" />
                <div>
                  <div className="font-bold text-rose-100">{alertBadge}</div>
                  <div className="text-[10px] text-rose-300">Sample anomaly trigger</div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Bottom Video Transport Bar */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#101827]/95 via-[#101827]/60 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono-tech text-white/80 w-10 text-right">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min="0"
              max="100"
              aria-label="Seek video timeline"
              value={duration ? (currentTime / duration) * 100 : 0}
              onChange={handleSeek}
              className="flex-1 h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#2563EB]"
            />
            <span className="text-[11px] font-mono-tech text-white/80 w-10">
              {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause video" : "Play video"}
                className="p-1.5 rounded hover:bg-white/10 transition"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute video" : "Mute video"}
                className="p-1.5 rounded hover:bg-white/10 transition"
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-1.5 rounded hover:bg-white/10 transition"
              aria-label="Toggle fullscreen"
              title="Fullscreen"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Info Strip */}
      <div className="px-4 py-2 bg-[#F4F7FB] border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
        <div className="flex items-center gap-3">
          <span>
            Channel: <strong className="text-[#14243A] font-mono-tech">{cameraName}</strong>
          </span>
          <span>·</span>
          <span>
            Tracked: <strong className="text-[#14243A] font-mono-tech">{activeVehicles}</strong>
          </span>
        </div>
        <span className="text-[11px] font-mono-tech text-[#2563EB] font-semibold">
          DEMO / SAMPLE REPLAY
        </span>
      </div>
    </div>
  );
}
