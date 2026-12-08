import React, { useState, useEffect } from "react";
import { X, CheckCircle2, Send, Eye, Compass, Gauge, Car } from "lucide-react";
import StatusBadge from "../common/StatusBadge";
import VideoFeedBox from "../video/VideoFeedBox";
import { getIncidentVideoSrc } from "../../data/mockData";

export default function IncidentDrawer({ incident, isOpen, onClose }) {
  const [triageState, setTriageState] = useState({ id: null, message: null });
  const triageStatus = triageState.id === incident?.id ? triageState.message : null;
  const setTriageStatus = (message) => setTriageState({ id: incident?.id ?? null, message });

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !incident) return null;

  const titleLower = (incident.event || incident.type || incident.category || "").toLowerCase();
  const isWrongSide = titleLower.includes("wrong");
  const isSpeed = titleLower.includes("speed");

  const movementDirection =
    incident.direction ||
    (isWrongSide
      ? "Westbound (Opposing)"
      : isSpeed
      ? "118.6 km/h (Simulated)"
      : titleLower.includes("pothole") || titleLower.includes("uneven")
      ? "Surface Defect Region"
      : titleLower.includes("water")
      ? "Submerged Lane Polygon"
      : "Stationary (0 km/h)");

  const expectedDirection =
    incident.expectedDirection || (isSpeed ? "Posted Limit: 80 km/h" : "Eastbound (Right)");

  const confidenceVal = incident.confidence
    ? parseFloat(incident.confidence) > 1
      ? (parseFloat(incident.confidence) / 100).toFixed(2)
      : incident.confidence
    : "0.94";

  const eventTitle = incident.event || incident.type || "Possible Incident";
  const vehicleId = String(incident.vehicleId || "").startsWith("#")
    ? incident.vehicleId
    : `#${incident.vehicleId}`;
  const cameraName = incident.camera || "Camera 01";
  const locationName = incident.location || "Highway Junction";
  const timeDetected = incident.time?.slice(0, 5) || "16:42";
  const videoSrc = getIncidentVideoSrc(incident);

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-slate-900/40 backdrop-blur-xs flex justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Incident Investigation"
    >
      <div
        className="w-full max-w-lg bg-white border-l border-slate-200 h-full flex flex-col shadow-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold font-mono-tech text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                {incident.id || "INC-2026-081"}
              </span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs font-mono-tech text-slate-500">{timeDetected} IST</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 mt-1">
              Incident Investigation (Prototype)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 transition"
            aria-label="Close drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="p-6 space-y-5 flex-1">
          <div className="surface-card p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <StatusBadge status={incident.status || "Under Review"} type="status" />
              <StatusBadge status={incident.severity || "HIGH"} type="severity" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 leading-snug">
              {eventTitle}
            </h4>
            <p className="text-xs text-slate-500">
              Illustrative trigger generated from YOLOv8 detection and ByteTrack spatial trajectory analysis.
            </p>
          </div>

          {/* Evidence Clip */}
          <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
            <div className="relative aspect-video w-full flex items-center justify-center">
              <VideoFeedBox
                src={videoSrc}
                label={`Sample Evidence — ${cameraName}`}
                streamType={eventTitle}
              />
              <div className="absolute top-2.5 left-2.5 bg-slate-900/85 text-white text-[10px] font-mono-tech px-2 py-0.5 rounded border border-white/10">
                Sample Clip: {cameraName}
              </div>
              <div className="absolute bottom-2.5 right-2.5 bg-slate-900/90 text-white text-[10px] font-mono-tech px-2 py-0.5 rounded font-semibold border border-white/10">
                SCORE: {Math.round(parseFloat(confidenceVal) * 100)}%
              </div>
            </div>
            <div className="p-2.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 flex items-center justify-between font-mono-tech">
              <span>Sample Optical Output</span>
              <span className="text-slate-500">24.0 FPS · 1080p</span>
            </div>
          </div>

          {/* Parameters */}
          <div className="surface-card rounded-xl divide-y divide-slate-100 text-xs overflow-hidden">
            <div className="p-3.5 flex justify-between items-center gap-4">
              <span className="text-slate-500 font-medium flex items-center gap-2 shrink-0">
                <Car className="w-3.5 h-3.5 text-blue-600" /> Tracked Object:
              </span>
              <span className="font-mono-tech font-bold text-slate-900">
                {vehicleId} ({incident.vehicleClass || "car"})
              </span>
            </div>
            <div className="p-3.5 flex justify-between items-center gap-4">
              <span className="text-slate-500 font-medium flex items-center gap-2 shrink-0">
                <Eye className="w-3.5 h-3.5 text-blue-600" /> Camera Channel:
              </span>
              <span className="font-semibold text-slate-800">{cameraName}</span>
            </div>
            <div className="p-3.5 flex justify-between items-center gap-4">
              <span className="text-slate-500 font-medium flex items-center gap-2 shrink-0">
                <Compass className="w-3.5 h-3.5 text-emerald-600" /> Sample Location:
              </span>
              <span className="font-medium text-slate-700 text-right truncate">{locationName}</span>
            </div>
            <div className="p-3.5 flex justify-between items-center gap-4">
              <span className="text-slate-500 font-medium flex items-center gap-2 shrink-0">
                <Gauge className="w-3.5 h-3.5 text-rose-600" /> Observed State:
              </span>
              <span className="font-mono-tech font-bold text-rose-700 text-right">{movementDirection}</span>
            </div>
            <div className="p-3.5 flex justify-between items-center gap-4">
              <span className="text-slate-500 font-medium shrink-0">Expected Baseline:</span>
              <span className="font-mono-tech font-semibold text-slate-800 text-right">{expectedDirection}</span>
            </div>
          </div>

          {triageStatus && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{triageStatus}</span>
            </div>
          )}

          {/* Prototype Triage Simulation Actions */}
          <div className="space-y-2.5 pt-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono-tech">
              Simulated Triage Workflow
            </span>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  setTriageStatus(`Simulation: ${incident.id} marked as verified for ${locationName}.`)
                }
                className="w-full py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Verify Event</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setTriageStatus(`Simulation: Alert routed to response queue for ${locationName}.`)
                }
                className="w-full py-2.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Route Alert</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setTriageStatus(`Simulation: ${incident.id} dismissed as false positive.`)
              }
              className="w-full py-2 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-medium transition"
            >
              Dismiss / False Trigger
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
