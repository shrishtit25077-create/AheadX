import React, { useState } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { analyticsData, systemMeta, riskMarkersData } from "../data/mockData";
import { Download } from "lucide-react";

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-[#E8EBEA] p-3 rounded-md shadow-md text-xs font-sans">
        <p className="text-[#111820] font-bold mb-1.5 font-mono-tech">{label}</p>
        <div className="space-y-1">
          {payload.map((entry, index) => (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-[#737D87]">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: entry.color || entry.fill }}
                />
                <span>{entry.name}:</span>
              </span>
              <span className="font-bold font-mono-tech text-[#111820]">{entry.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
}

export default function Analytics({ incidents = [] }) {
  const [timeRange, setTimeRange] = useState("24h");
  const { summaryMetrics } = systemMeta;

  const multiplier = timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : 1;
  const trendData = analyticsData.eventTrends.map((d) => ({
    ...d,
    total: d.total * multiplier,
    wrongSide: d.wrongSide * multiplier,
    blockage: d.blockage * multiplier,
  }));

  const highRiskSectors = [...riskMarkersData]
    .sort((a, b) => (b.recentEventsCount || 0) - (a.recentEventsCount || 0))
    .slice(0, 4);

  const severityBreakdown = [
    {
      label: "Critical (High)",
      count: incidents.filter((i) => i.severity === "High").length,
      color: "#E5484D",
    },
    {
      label: "Warning (Medium)",
      count: incidents.filter((i) => i.severity === "Medium").length,
      color: "#E6A23C",
    },
    {
      label: "Informational (Low)",
      count: incidents.filter((i) => i.severity === "Low").length,
      color: "#3B82F6",
    },
  ];

  const handleDownloadReport = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      disclaimer: "Illustrative prototype sample analytics from AheadX.",
      horizon: timeRange,
      eventTrends: trendData,
      eventsByType: analyticsData.eventsByType,
      cameraActivity: analyticsData.cameraActivity,
      severityBreakdown,
      highRiskSectors,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `aheadx-sample-analytics-${timeRange}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#E8EBEA]">
        <div>
          <h2 className="text-xl font-bold text-[#111820] tracking-tight">
            Intelligence Reports
          </h2>
          <p className="text-xs text-[#737D87] mt-1">
            Illustrative traffic trends, risk category distribution, camera sector comparisons, and corridor summaries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 bg-white p-1 rounded-md border border-[#E8EBEA] text-xs">
            {["24h", "7d", "30d"].map((range) => (
              <button
                type="button"
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1 rounded transition uppercase font-semibold ${
                  timeRange === range
                    ? "bg-[#15966B] text-white"
                    : "text-[#737D87] hover:text-[#111820]"
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleDownloadReport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-[#E8EBEA] text-[#111820] hover:bg-[#F7F8F7] text-xs font-semibold transition"
          >
            <Download className="w-3.5 h-3.5 text-[#737D87]" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="bg-white border border-[#E8EBEA] rounded-md grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E8EBEA]">
        <div className="p-5">
          <div className="text-3xl font-bold font-mono-tech text-[#111820]">
            {summaryMetrics.vehiclesMonitored}
          </div>
          <div className="text-xs text-[#737D87] mt-1">Tracked Objects (sample)</div>
        </div>
        <div className="p-5">
          <div className="text-3xl font-bold font-mono-tech text-[#E5484D]">
            {summaryMetrics.activeEvents}
          </div>
          <div className="text-xs text-[#737D87] mt-1">Flagged Risk Events</div>
        </div>
        <div className="p-5">
          <div className="text-3xl font-bold font-mono-tech text-[#111820]">
            {summaryMetrics.highRiskIncidents}
          </div>
          <div className="text-xs text-[#737D87] mt-1">Priority Triage Items</div>
        </div>
        <div className="p-5">
          <div className="text-3xl font-bold font-mono-tech text-[#15966B]">
            {summaryMetrics.camerasOnline}/{summaryMetrics.totalCameras}
          </div>
          <div className="text-xs text-[#737D87] mt-1">Sample Channels Active</div>
        </div>
      </div>

      {/* Primary Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-[#E8EBEA] rounded-md p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E8EBEA]">
            <div>
              <h3 className="text-sm font-bold text-[#111820]">
                Traffic &amp; Risk Trends ({timeRange.toUpperCase()})
              </h3>
              <p className="text-xs text-[#737D87]">Total sample events vs. wrong-side events</p>
            </div>
            <span className="text-[11px] font-mono-tech text-[#737D87]">Illustrative</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#15966B" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#15966B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EBEA" vertical={false} />
                <XAxis dataKey="hour" stroke="#737D87" fontSize={11} tickLine={false} />
                <YAxis stroke="#737D87" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Total Sample Events"
                  stroke="#15966B"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#trendGreen)"
                />
                <Area
                  type="monotone"
                  dataKey="wrongSide"
                  name="Wrong-Side Events"
                  stroke="#E5484D"
                  strokeWidth={2}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#E8EBEA] rounded-md p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E8EBEA]">
            <div>
              <h3 className="text-sm font-bold text-[#111820]">
                Risk Category Distribution
              </h3>
              <p className="text-xs text-[#737D87]">Sample breakdown across detection categories</p>
            </div>
            <span className="text-[11px] font-mono-tech text-[#737D87]">Illustrative</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analyticsData.eventsByType} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EBEA" vertical={false} />
                <XAxis dataKey="name" stroke="#737D87" fontSize={11} tickLine={false} />
                <YAxis stroke="#737D87" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                <Bar dataKey="count" name="Sample Count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Camera Sector Activity + Highest-Risk Sectors & Severity Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-[#E8EBEA] rounded-md p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E8EBEA]">
            <div>
              <h3 className="text-sm font-bold text-[#111820]">
                Camera Sector Activity (Illustrative)
              </h3>
              <p className="text-xs text-[#737D87]">
                Tracked objects vs. sample events across the 6 camera channels
              </p>
            </div>
            <span className="text-[11px] font-mono-tech text-[#737D87]">6 Channels</span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analyticsData.cameraActivity} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EBEA" vertical={false} />
                <XAxis dataKey="camera" stroke="#737D87" fontSize={11} tickLine={false} />
                <YAxis stroke="#737D87" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                <Bar dataKey="tracked" name="Tracked Vehicles" fill="#17212B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="events" name="Sample Events" fill="#E5484D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Highest-Risk Sectors & Incident Severity Breakdown */}
        <div className="lg:col-span-5 bg-white border border-[#E8EBEA] rounded-md p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#E8EBEA]">
              <h3 className="text-sm font-bold text-[#111820]">Highest-Risk Sectors (Sample)</h3>
              <span className="text-[11px] font-mono-tech text-[#737D87]">By sample count</span>
            </div>
            <div className="divide-y divide-[#E8EBEA]">
              {highRiskSectors.map((zone) => (
                <div key={zone.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#111820] truncate">{zone.name}</div>
                    <div className="text-[11px] font-mono-tech text-[#737D87]">
                      {zone.camera} · {zone.hourlyDensity}
                    </div>
                  </div>
                  <span className="font-mono-tech font-bold text-[#111820] shrink-0">
                    {zone.recentEventsCount} events
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#E8EBEA] space-y-2.5">
            <div className="text-xs font-bold text-[#111820]">
              Incident Severity Distribution ({incidents.length} sample items)
            </div>
            <div className="space-y-2">
              {severityBreakdown.map((item) => {
                const pct = incidents.length ? Math.round((item.count / incidents.length) * 100) : 0;
                return (
                  <div key={item.label} className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#737D87]">{item.label}</span>
                      <span className="font-mono-tech font-semibold text-[#111820]">
                        {item.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#F7F8F7] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
