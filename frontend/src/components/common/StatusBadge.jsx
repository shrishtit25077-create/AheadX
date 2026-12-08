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
        <span className={`inline-flex items-center gap-1.5 ${sizeClasses} rounded font-mono-tech font-semibold text-[#E5484D] bg-[#E5484D]/10 border border-[#E5484D]/25`}>
          <span className="w-1.5 h-1.5 rounded-full bg-[#E5484D]" />
          {status}
        </span>
      );
    }
    if (normalized.includes("review") || normalized.includes("investigat") || normalized.includes("warning")) {
      return (
        <span className={`inline-flex items-center gap-1.5 ${sizeClasses} rounded font-mono-tech font-semibold text-[#A16207] bg-[#E6A23C]/15 border border-[#E6A23C]/35`}>
          <span className="w-1.5 h-1.5 rounded-full bg-[#E6A23C]" />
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
        <span className={`inline-flex items-center ${sizeClasses} rounded font-mono-tech font-bold text-[#E5484D] bg-[#E5484D]/10 border border-[#E5484D]/25`}>
          CRITICAL
        </span>
      );
    }
    if (normalized === "medium") {
      return (
        <span className={`inline-flex items-center ${sizeClasses} rounded font-mono-tech font-semibold text-[#A16207] bg-[#E6A23C]/15 border border-[#E6A23C]/35`}>
          WARNING
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center ${sizeClasses} rounded font-mono-tech font-medium text-[#3B82F6] bg-[#3B82F6]/10 border border-[#3B82F6]/25`}>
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
