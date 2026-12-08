import React from "react";
import StatusBadge from "../common/StatusBadge";
import { Info, ArrowUpRight } from "lucide-react";

export default function IncidentTable({ incidents = [], onSelectIncident }) {
  if (incidents.length === 0) {
    return (
      <div className="bg-white border border-[#E8EBEA] rounded-md p-12 text-center">
        <Info className="w-7 h-7 text-[#6B7280] mx-auto mb-2.5" />
        <p className="text-sm font-semibold text-[#111820]">
          No incidents match the selected filter criteria.
        </p>
        <p className="text-xs text-[#6B7280] mt-1">
          Adjust the filter tab or search query.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#E8EBEA] rounded-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[780px]">
          <thead className="bg-[#F7F8F7] border-b border-[#E8EBEA] text-[#6B7280] font-semibold uppercase tracking-wider font-mono-tech text-[11px]">
            <tr>
              <th className="py-3 px-4">Incident ID</th>
              <th className="py-3 px-4">Detection Type</th>
              <th className="py-3 px-4">Location</th>
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-4">Severity</th>
              <th className="py-3 px-4">Review Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8EBEA] text-[#111820] bg-white">
            {incidents.map((item) => (
              <tr
                key={item.id}
                tabIndex={0}
                onClick={() => onSelectIncident && onSelectIncident(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (onSelectIncident) onSelectIncident(item);
                  }
                }}
                className="hover:bg-[#F7F8F7] cursor-pointer transition-colors group focus:outline-none focus:bg-[#F7F8F7]"
              >
                <td className="py-3.5 px-4 font-mono-tech font-semibold text-[#111820] whitespace-nowrap">
                  {item.id}
                </td>

                <td className="py-3.5 px-4">
                  <div className="font-semibold text-[#111820]">{item.event}</div>
                  <div className="text-[11px] text-[#6B7280] font-mono-tech">
                    {item.vehicleId} ({item.vehicleClass}) · {item.camera}
                  </div>
                </td>

                <td className="py-3.5 px-4 text-[#6B7280] max-w-xs truncate">
                  {item.location}
                </td>

                <td className="py-3.5 px-4 font-mono-tech text-[#6B7280] whitespace-nowrap">
                  {item.time} IST
                </td>

                <td className="py-3.5 px-4 whitespace-nowrap">
                  <StatusBadge status={item.severity} type="severity" size="xs" />
                </td>

                <td className="py-3.5 px-4 whitespace-nowrap">
                  <StatusBadge status={item.status} type="status" size="xs" />
                </td>

                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <span className="inline-flex items-center gap-1 text-[#15966B] font-semibold group-hover:underline">
                    <span>Review</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
