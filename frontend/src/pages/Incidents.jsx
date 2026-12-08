import React, { useState } from "react";
import IncidentTable from "../components/events/IncidentTable";
import IncidentDrawer from "../components/events/IncidentDrawer";
import { Search, Download } from "lucide-react";

export default function Incidents({ incidents = [], onUpdateIncidentStatus }) {
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIncidentId, setSelectedIncidentId] = useState(null);

  const selectedIncident =
    incidents.find((item) => item.id === selectedIncidentId) || null;

  const hazardCategories = ["pothole", "uneven-road", "water-logging", "speed", "accident"];

  const filters = [
    { id: "all", label: "All", count: incidents.length },
    { id: "wrong-side", label: "Wrong-Side", count: incidents.filter((i) => i.category === "wrong-side").length },
    { id: "blockage", label: "Blockage", count: incidents.filter((i) => i.category === "blockage").length },
    {
      id: "hazards",
      label: "Hazards & Speed",
      count: incidents.filter((i) => hazardCategories.includes(i.category)).length,
    },
    {
      id: "under-review",
      label: "Under Review",
      count: incidents.filter((i) => i.status.toLowerCase().includes("review")).length,
    },
    {
      id: "resolved",
      label: "Resolved",
      count: incidents.filter((i) => i.status.toLowerCase().includes("resolved")).length,
    },
  ];

  const filteredIncidents = incidents.filter((item) => {
    if (activeFilter === "wrong-side" && item.category !== "wrong-side") return false;
    if (activeFilter === "blockage" && item.category !== "blockage") return false;
    if (activeFilter === "hazards" && !hazardCategories.includes(item.category)) return false;
    if (activeFilter === "under-review" && !item.status.toLowerCase().includes("review")) return false;
    if (activeFilter === "resolved" && !item.status.toLowerCase().includes("resolved")) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchId = item.id.toLowerCase().includes(q) || item.vehicleId.toLowerCase().includes(q);
      const matchLoc = item.location.toLowerCase().includes(q);
      const matchCam = item.camera.toLowerCase().includes(q);
      const matchEvent = item.event.toLowerCase().includes(q);
      if (!matchId && !matchLoc && !matchCam && !matchEvent) return false;
    }

    return true;
  });

  const handleExportCsv = () => {
    const headers = [
      "Incident ID",
      "Detection Type",
      "Object ID",
      "Class",
      "Camera",
      "Location",
      "Timestamp",
      "Status",
      "Severity",
    ];
    const rows = filteredIncidents.map((item) => [
      item.id,
      item.event,
      item.vehicleId,
      item.vehicleClass,
      item.camera,
      item.location,
      item.time,
      item.status,
      item.severity,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "aheadx-sample-incidents.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#E8EBEA]">
        <div>
          <h2 className="text-xl font-bold text-[#111820] tracking-tight">
            Incident Triage
          </h2>
          <p className="text-xs text-[#737D87] mt-1">
            Illustrative operator review registry across sample corridor detections.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-[#737D87] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Search incidents"
              placeholder="Search ID, location, type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-md border border-[#E8EBEA] bg-white text-xs text-[#111820] placeholder-[#737D87] focus:outline-none focus:border-[#15966B]"
            />
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-[#E8EBEA] text-[#111820] hover:bg-[#F7F8F7] text-xs font-semibold transition"
          >
            <Download className="w-3.5 h-3.5 text-[#737D87]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1 bg-white p-1 rounded-md border border-[#E8EBEA] text-xs overflow-x-auto max-w-full w-fit">
        {filters.map((filter) => (
          <button
            type="button"
            key={filter.id}
            onClick={() => setActiveFilter(filter.id)}
            className={`px-3 py-1 rounded transition font-medium whitespace-nowrap ${
              activeFilter === filter.id
                ? "bg-[#15966B] text-white"
                : "text-[#737D87] hover:text-[#111820]"
            }`}
          >
            {filter.label} ({filter.count})
          </button>
        ))}
      </div>

      <IncidentTable
        incidents={filteredIncidents}
        onSelectIncident={(incident) => setSelectedIncidentId(incident.id)}
      />

      <IncidentDrawer
        incident={selectedIncident}
        isOpen={!!selectedIncident}
        onClose={() => setSelectedIncidentId(null)}
        onUpdateStatus={onUpdateIncidentStatus}
      />
    </div>
  );
}
