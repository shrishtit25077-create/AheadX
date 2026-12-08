import React from "react";

export default function StatusBadge({ status, type = "status", size = "sm" }) {
  if (!status) return null;

  const normalized = String(status).toLowerCase();

  const sizeClasses = size === "xs"
    ? "px-2 py-0.5 text-[10px]"
    : "px-2.5 py-0.5 text-[11px]";

  if (type === "status") {
    if (normalized.includes("detected") || normalized.includes("critical") || normalized.includes("alert")) {
      return (
        <span className={`inline-flex items-center gap-1.5 ${sizeClasses} rounded font-mono-tech font-semibold text-[#DC4545] bg-[#DC4545]/10 border border-[#DC4545]/25`}>
          <span className="w-1.5 h-1.5 rounded-full bg-[#DC4545]" />
          {status}
        </span>
      );
    }
    if (normalized.includes("review") || normalized.includes("investigat") || normalized.includes("warning")) {
      return (
        <span className={`inline-flex items-center gap-1.5 ${sizeClasses} rounded font-mono-tech font-semibold text-[#B45309] bg-[#E5A13B]/15 border border-[#E5A13B]/35`}>
          <span className="w-1.5 h-1.5 rounded-full bg-[#E5A13B]" />
          Under Review
        </span>
      );
    }
    if (normalized.includes("resolved") || normalized.includes("cleared") || normalized.includes("online") || normalized.includes("normal")) {
      return (
        <span className={`inline-flex items-center gap-1.5 ${sizeClasses} rounded font-mono-tech font-semibold text-[#15966B] bg-[#15966B]/10 border border-[#15966B]/25`}>
          <span className="w-1.5 h-1.5 rounded-full bg-[#15966B]" />
          {status}
        </span>
      );
    }
  }

  if (type === "severity") {
    if (normalized === "high" || normalized === "critical") {
      return (
        <span className={`inline-flex items-center ${sizeClasses} rounded font-mono-tech font-bold text-[#DC4545] bg-[#DC4545]/10 border border-[#DC4545]/25`}>
          CRITICAL
        </span>
      );
    }
    if (normalized === "medium") {
      return (
        <span className={`inline-flex items-center ${sizeClasses} rounded font-mono-tech font-semibold text-[#B45309] bg-[#E5A13B]/15 border border-[#E5A13B]/35`}>
          WARNING
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center ${sizeClasses} rounded font-mono-tech font-medium text-[#6B7280] bg-[#F7F8F7] border border-[#E8EBEA]`}>
        INFO
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center ${sizeClasses} rounded font-mono-tech font-medium text-[#111820] bg-[#F7F8F7] border border-[#E8EBEA]`}>
      {status}
    </span>
  );
}
