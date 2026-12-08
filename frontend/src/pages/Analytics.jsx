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
import { analyticsData, systemMeta } from "../data/mockData";
import { Download } from "lucide-react";

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-[#E8EBEA] p-3 rounded-md shadow-md text-xs font-sans">
        <p className="text-[#111820] font-bold mb-1.5 font-mono-tech">{label}</p>
        <div className="space-y-1">
          {payload.map((entry, index) => (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-[#6B7280]">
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

export default function Analytics() {
  const [timeRange, setTimeRange] = useState("24h");
  const { summaryMetrics } = systemMeta;

  const multiplier = timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : 1;
  const trendData = analyticsData.eventTrends.map((d) => ({
    ...d,
    total: d.total * multiplier,
    wrongSide: d.wrongSide * multiplier,
    blockage: d.blockage * multiplier,
  }));

  const handleDownloadReport = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      disclaimer: "Illustrative prototype sample analytics from AheadX.",
      horizon: timeRange,
      eventTrends: trendData,
      eventsByType: analyticsData.eventsByType,
      cameraActivity: analyticsData.cameraActivity,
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
          <p className="text-xs text-[#6B7280] mt-1">
            Illustrative traffic trends, risk distribution, and corridor sector metrics.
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
                    : "text-[#6B7280] hover:text-[#111820]"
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
            <Download className="w-3.5 h-3.5 text-[#6B7280]" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Clean Large Typography KPI Bar (Divided by fine hairlines) */}
      <div className="bg-white border border-[#E8EBEA] rounded-md grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E8EBEA]">
        <div className="p-5">
          <div className="text-3xl font-bold font-mono-tech text-[#111820]">
            {summaryMetrics.vehiclesMonitored}
          </div>
          <div className="text-xs text-[#6B7280] mt-1">Tracked objects (sample)</div>
        </div>
        <div className="p-5">
          <div className="text-3xl font-bold font-mono-tech text-[#DC4545]">
            {summaryMetrics.activeEvents}
          </div>
          <div className="text-xs text-[#6B7280] mt-1">Flagged risk events</div>
        </div>
        <div className="p-5">
          <div className="text-3xl font-bold font-mono-tech text-[#111820]">
            {summaryMetrics.highRiskIncidents}
          </div>
          <div className="text-xs text-[#6B7280] mt-1">Priority triage items</div>
        </div>
        <div className="p-5">
          <div className="text-3xl font-bold font-mono-tech text-[#15966B]">
            {summaryMetrics.camerasOnline}/{summaryMetrics.totalCameras}
          </div>
          <div className="text-xs text-[#6B7280] mt-1">Sample channels active</div>
        </div>
      </div>

      {/* Focused Charts (2-up + 1 wide) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Traffic & Risk Trends */}
        <div className="bg-white border border-[#E8EBEA] rounded-md p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E8EBEA]">
            <div>
              <h3 className="text-sm font-bold text-[#111820]">
                Traffic &amp; Risk Trends ({timeRange.toUpperCase()})
              </h3>
              <p className="text-xs text-[#6B7280]">Illustrative hourly occurrence curve</p>
            </div>
            <span className="text-[11px] font-mono-tech text-[#6B7280]">Sample</span>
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
                <XAxis dataKey="hour" stroke="#6B7280" fontSize={11} tickLine={false} />
                <YAxis stroke="#6B7280" fontSize={11} tickLine={false} />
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
                  stroke="#DC4545"
                  strokeWidth={2}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Category Distribution */}
        <div className="bg-white border border-[#E8EBEA] rounded-md p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E8EBEA]">
            <div>
              <h3 className="text-sm font-bold text-[#111820]">
                Risk Category Distribution
              </h3>
              <p className="text-xs text-[#6B7280]">Sample breakdown across detection types</p>
            </div>
            <span className="text-[11px] font-mono-tech text-[#6B7280]">Sample</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analyticsData.eventsByType} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EBEA" vertical={false} />
                <XAxis dataKey="name" stroke="#6B7280" fontSize={11} tickLine={false} />
                <YAxis stroke="#6B7280" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                <Bar dataKey="count" name="Sample Count" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Location-Based Corridor Activity */}
      <div className="bg-white border border-[#E8EBEA] rounded-md p-5">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E8EBEA]">
          <div>
            <h3 className="text-sm font-bold text-[#111820]">
              Camera Sector Activity (Illustrative)
            </h3>
            <p className="text-xs text-[#6B7280]">Sample tracked vehicles and flagged events per channel</p>
          </div>
          <span className="text-[11px] font-mono-tech text-[#6B7280]">6 Channels</span>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analyticsData.cameraActivity} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EBEA" vertical={false} />
              <XAxis dataKey="camera" stroke="#6B7280" fontSize={11} tickLine={false} />
              <YAxis stroke="#6B7280" fontSize={11} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
              <Bar dataKey="tracked" name="Tracked Vehicles" fill="#111820" radius={[4, 4, 0, 0]} />
              <Bar dataKey="events" name="Sample Events" fill="#DC4545" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
