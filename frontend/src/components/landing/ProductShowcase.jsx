import React, { useState } from "react";
import { Link } from "react-router-dom";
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
} from "recharts";
import {
  MapPin,
  TrendingUp,
  PieChart,
  ArrowUpRight,
  Layers,
  AlertTriangle,
  Video,
  Activity,
  Gauge,
} from "lucide-react";
import { analyticsData, riskMarkersData, camerasData } from "../../data/mockData";

const HEATMAP_SEGMENTS = [
  { id: "seg-1", zone: "S4 Junction", cells: [3, 4, 3, 2, 4, 3] },
  { id: "seg-2", zone: "N. Overpass", cells: [2, 3, 4, 3, 2, 2] },
  { id: "seg-3", zone: "E. Slipway", cells: [1, 2, 3, 2, 2, 1] },
  { id: "seg-4", zone: "S6 Basin", cells: [2, 1, 2, 3, 1, 1] },
  { id: "seg-5", zone: "Toll Approach", cells: [1, 2, 2, 1, 2, 1] },
];

const RISK_CATEGORIES = [
  { label: "Wrong-Side Vector", count: 3, tone: "rose" },
  { label: "Lane Blockage", count: 4, tone: "amber" },
  { label: "Surface / Pothole", count: 2, tone: "blue" },
  { label: "Water Logging", count: 1, tone: "cyan" },
  { label: "Speed Variance", count: 1, tone: "slate" },
];

function heatCellColor(level) {
  if (level >= 4) return "bg-rose-600/90 text-white";
  if (level === 3) return "bg-amber-500/85 text-white";
  if (level === 2) return "bg-blue-500/45 text-slate-900";
  return "bg-[#EAF2FF] text-slate-600";
}

export function HeroInterfacePreview() {
  const [activeZoneIdx, setActiveZoneIdx] = useState(0);
  const zone = riskMarkersData[activeZoneIdx] || riskMarkersData[0];

  const riskBadgeClass =
    zone.riskColor === "red"
      ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
      : zone.riskColor === "yellow"
      ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
      : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";

  const nodes = [
    { x: 76, y: 88, color: "#EF4444", idx: 0, tag: "Z1" },
    { x: 184, y: 66, color: "#EF4444", idx: 1, tag: "Z2" },
    { x: 282, y: 102, color: "#F59E0B", idx: 2, tag: "Z3" },
    { x: 374, y: 58, color: "#F59E0B", idx: 3, tag: "Z4" },
    { x: 432, y: 112, color: "#10B981", idx: 4, tag: "Z5" },
  ];

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-[0_20px_50px_-15px_rgba(20,35,56,0.12)] overflow-hidden">
      {/* Console Window Bar */}
      <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-2 h-2 rounded-full bg-slate-300" />
            <span className="w-2 h-2 rounded-full bg-slate-300" />
            <span className="w-2 h-2 rounded-full bg-slate-300" />
          </div>
          <span className="text-[11px] font-semibold text-[#142338] truncate">
            AheadX Spatial Risk Intelligence
          </span>
        </div>
        <span className="text-[10px] font-mono-tech font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#EAF2FF] text-[#2563EB] border border-blue-200 shrink-0">
          Sample Data · Prototype
        </span>
      </div>

      {/* Main Dark-Navy Spatial Corridor Canvas */}
      <div className="bg-[#101820] p-4 sm:p-5 text-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-soft-pulse" />
            <span>CORRIDOR NETWORK &amp; RISK HEATMAP</span>
          </div>
          <span className="text-slate-400">Select checkpoint node</span>
        </div>

        <div className="relative rounded-lg border border-slate-700/80 bg-[#0B1626] p-3 overflow-hidden">
          <svg
            viewBox="0 0 490 155"
            className="w-full h-36 sm:h-40"
            role="img"
            aria-label="Conceptual road network visualization with risk heatmap clusters and corridor markers"
          >
            <defs>
              <radialGradient id="heatHigh" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#EF4444" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="heatMed" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="heatLow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Subtle Coordinate Grid */}
            {[30, 60, 90, 120].map((y) => (
              <line key={`hy-${y}`} x1="0" y1={y} x2="490" y2={y} stroke="#1E293B" strokeWidth="1" />
            ))}
            {[80, 160, 240, 320, 400].map((x) => (
              <line key={`vx-${x}`} x1={x} y1="0" x2={x} y2="155" stroke="#1E293B" strokeWidth="1" />
            ))}

            {/* Secondary Connector Roads */}
            <path d="M 140 150 Q 170 105, 184 66 T 230 14" fill="none" stroke="#1E293B" strokeWidth="8" strokeLinecap="round" />
            <path d="M 282 102 Q 325 130, 395 142" fill="none" stroke="#1E293B" strokeWidth="7" strokeLinecap="round" />

            {/* Primary Arterial Highway */}
            <path
              d="M 16 105 C 95 95, 130 66, 184 66 C 235 66, 245 102, 282 102 C 325 102, 345 58, 374 58 C 405 58, 415 112, 474 108"
              fill="none"
              stroke="#334155"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <path
              d="M 16 105 C 95 95, 130 66, 184 66 C 235 66, 245 102, 282 102 C 325 102, 345 58, 374 58 C 405 58, 415 112, 474 108"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="1.75"
              strokeDasharray="6 6"
              className="animate-dash-flow"
            />

            {/* Heatmap Intensity Overlays */}
            <circle cx="76" cy="88" r="34" fill="url(#heatHigh)" />
            <circle cx="184" cy="66" r="32" fill="url(#heatHigh)" />
            <circle cx="282" cy="102" r="28" fill="url(#heatMed)" />
            <circle cx="374" cy="58" r="24" fill="url(#heatMed)" />
            <circle cx="432" cy="112" r="22" fill="url(#heatLow)" />

            {/* Interactive Location Markers */}
            {nodes.map((pt) => {
              const selected = activeZoneIdx === pt.idx;
              return (
                <g
                  key={pt.tag}
                  className="cursor-pointer"
                  onClick={() => setActiveZoneIdx(pt.idx)}
                >
                  {selected && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="14"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeOpacity="0.55"
                      strokeWidth="1.5"
                    />
                  )}
                  <circle cx={pt.x} cy={pt.y} r="6.5" fill={pt.color} stroke="#FFFFFF" strokeWidth="2" />
                  <text
                    x={pt.x}
                    y={pt.y - 11}
                    textAnchor="middle"
                    fill="#CBD5E1"
                    fontSize="9"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {pt.tag}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Compact Zone Switcher */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {riskMarkersData.slice(0, 5).map((m, idx) => (
              <button
                type="button"
                key={m.id}
                onClick={() => setActiveZoneIdx(idx)}
                className={`text-[10px] font-mono-tech px-2 py-1 rounded border transition ${
                  activeZoneIdx === idx
                    ? "bg-[#2563EB] text-white border-blue-400"
                    : "bg-[#101F33] text-slate-300 border-slate-700 hover:border-slate-500"
                }`}
              >
                Z{idx + 1}: {m.name.split(" ").slice(0, 2).join(" ")}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Checkpoint Telemetry + Mini Trend Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-7 rounded-lg bg-[#0B1626] border border-slate-700/80 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-white truncate">{zone.name}</span>
              <span className={`text-[10px] font-mono-tech font-semibold px-2 py-0.5 rounded border ${riskBadgeClass}`}>
                {zone.riskLevel} Risk
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">
              {zone.roadType} · {zone.lastDetectedEvent}
            </p>
            <div className="grid grid-cols-3 gap-2 pt-1 text-[10px] font-mono-tech">
              <div className="bg-[#101F33] px-2 py-1.5 rounded border border-slate-800">
                <span className="text-slate-400 block">Flow</span>
                <span className="text-white font-semibold">{zone.hourlyDensity}</span>
              </div>
              <div className="bg-[#101F33] px-2 py-1.5 rounded border border-slate-800">
                <span className="text-slate-400 block">Limit</span>
                <span className="text-white font-semibold">{zone.speedLimit}</span>
              </div>
              <div className="bg-[#101F33] px-2 py-1.5 rounded border border-slate-800">
                <span className="text-slate-400 block">Triggers</span>
                <span className="text-rose-300 font-semibold">{zone.recentEventsCount} sample</span>
              </div>
            </div>
          </div>

          <div className="sm:col-span-5 rounded-lg bg-[#0B1626] border border-slate-700/80 p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[10px] font-mono-tech text-slate-400">
              <span>24H SAMPLE RISK INDEX</span>
              <span className="text-blue-400">TREND</span>
            </div>
            <svg viewBox="0 0 160 44" className="w-full h-11 my-1" aria-hidden="true">
              <polyline
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2"
                points="4,36 22,32 40,34 58,26 76,18 94,22 112,14 130,8 148,19 156,28"
              />
              <circle cx="130" cy="8" r="3" fill="#EF4444" />
            </svg>
            <div className="flex items-center justify-between text-[10px] font-mono-tech text-slate-400">
              <span>Peak Window: 18:00</span>
              <span className="text-slate-200">Illustrative</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Risk Category & Action Footer */}
      <div className="px-4 py-3 bg-white border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {RISK_CATEGORIES.slice(0, 4).map((cat) => (
            <span
              key={cat.label}
              className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[#142338]"
            >
              {cat.label}
            </span>
          ))}
        </div>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] shrink-0"
        >
          <span>Open Full Prototype</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

export default function ProductShowcase() {
  const [activeTab, setActiveTab] = useState("overview");

  const tabs = [
    { id: "overview", label: "Risk Heatmap & Zones", icon: MapPin },
    { id: "trends", label: "Traffic & Risk Trends", icon: TrendingUp },
    { id: "monitoring", label: "Monitoring Panels", icon: Video },
    { id: "distribution", label: "Risk Categories", icon: PieChart },
  ];

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-[0_12px_36px_-12px_rgba(20,35,56,0.08)] overflow-hidden">
      {/* Application Frame Top Bar */}
      <div className="px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[11px] font-mono-tech font-semibold uppercase tracking-wider text-[#2563EB] bg-[#EAF2FF] border border-blue-200 px-2.5 py-0.5 rounded">
            Conceptual Dashboard Prototype
          </span>
          <span className="text-xs text-[#64748B]">
            Illustrative sample data · Not connected to live traffic infrastructure
          </span>
        </div>

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition shrink-0 w-fit"
        >
          <span>Launch Interactive Workspace</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Workspace Shell: Mini Navigation Rail + Active Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Mini Sidebar Rail */}
        <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-[#E2E8F0] bg-[#F8FAFC]/70 p-4 space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono-tech font-bold uppercase tracking-wider text-[#64748B] px-2">
              Dashboard Views
            </span>
            <div className="flex lg:flex-col gap-1 overflow-x-auto pt-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    type="button"
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap text-left ${
                      active
                        ? "bg-[#EAF2FF] text-[#2563EB] border border-blue-200"
                        : "text-[#64748B] hover:text-[#142338] hover:bg-white border border-transparent"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sample Risk Summary */}
          <div className="hidden lg:block p-3.5 rounded-lg bg-white border border-[#E2E8F0] space-y-2.5">
            <div className="text-[10px] font-mono-tech font-bold uppercase tracking-wider text-[#64748B]">
              Sample Corridor Snapshot
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Checkpoints</span>
                <span className="font-mono-tech font-bold text-[#142338]">{riskMarkersData.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">High-Risk Zones</span>
                <span className="font-mono-tech font-bold text-rose-600">
                  {riskMarkersData.filter((m) => m.riskColor === "red").length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Sample Feeds</span>
                <span className="font-mono-tech font-bold text-[#142338]">{camerasData.length}</span>
              </div>
            </div>
            <Link
              to="/risk-map"
              className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
            >
              <span>Open GIS Risk Map</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Main Prototype Panel */}
        <div className="lg:col-span-9 p-5 sm:p-6 bg-white">
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Road-Risk Heatmap Matrix */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div className="xl:col-span-6 p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-[#142338]">
                        Temporal-Spatial Road-Risk Heatmap
                      </h3>
                      <p className="text-[11px] text-[#64748B]">
                        Illustrative risk density across corridor zones and time slices
                      </p>
                    </div>
                    <span className="text-[10px] font-mono-tech text-[#64748B]">06:00 → 22:00</span>
                  </div>

                  <div className="space-y-2">
                    <div className="grid grid-cols-7 gap-1.5 text-[10px] font-mono-tech text-[#64748B] pl-1">
                      <span className="col-span-1">Zone</span>
                      {["06h", "10h", "14h", "18h", "20h", "22h"].map((h) => (
                        <span key={h} className="text-center">{h}</span>
                      ))}
                    </div>
                    {HEATMAP_SEGMENTS.map((row) => (
                      <div key={row.id} className="grid grid-cols-7 gap-1.5 items-center">
                        <span className="text-[11px] font-medium text-[#142338] truncate pr-1">
                          {row.zone}
                        </span>
                        {row.cells.map((lvl, idx) => (
                          <div
                            key={`${row.id}-${idx}`}
                            className={`h-7 rounded flex items-center justify-center text-[10px] font-mono-tech font-semibold ${heatCellColor(
                              lvl
                            )}`}
                            title={`${row.zone}: Risk tier ${lvl}/4 (illustrative)`}
                          >
                            {lvl >= 4 ? "HIGH" : lvl === 3 ? "MED" : "LOW"}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>

                {/* High-Risk Location Indicators */}
                <div className="xl:col-span-6 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#142338]">
                      High-Risk Location Indicators
                    </h3>
                    <Link
                      to="/risk-map"
                      className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1"
                    >
                      <span>Interactive Map</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-xl overflow-hidden">
                    {riskMarkersData.slice(0, 5).map((zone) => (
                      <div
                        key={zone.id}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-white hover:bg-[#F8FAFC] transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                zone.riskColor === "red"
                                  ? "bg-rose-600"
                                  : zone.riskColor === "yellow"
                                  ? "bg-amber-500"
                                  : "bg-emerald-600"
                              }`}
                            />
                            <span className="text-xs font-semibold text-[#142338] truncate">
                              {zone.name}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#64748B] truncate pl-4">
                            {zone.lastDetectedEvent}
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-mono-tech font-semibold px-2 py-0.5 rounded border shrink-0 ${
                            zone.riskColor === "red"
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : zone.riskColor === "yellow"
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200"
                          }`}
                        >
                          {zone.riskLevel.toUpperCase()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "trends" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#142338]">
                    Illustrative Hourly Risk Pattern Curve
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Sample anomaly frequency across wrong-side, blockage, and aggregate corridor events.
                  </p>
                </div>
                <Link
                  to="/analytics"
                  className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1"
                >
                  <span>Full Analytics</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analyticsData.eventTrends} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="showcaseTotal2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="hour" stroke="#64748B" fontSize={11} tickLine={false} />
                    <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="total"
                      name="Total Sample Events"
                      stroke="#2563EB"
                      strokeWidth={2.25}
                      fill="url(#showcaseTotal2)"
                    />
                    <Area
                      type="monotone"
                      dataKey="wrongSide"
                      name="Wrong-Side Events"
                      stroke="#DC2626"
                      strokeWidth={2}
                      fillOpacity={0}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeTab === "monitoring" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#142338]">
                    Sample Traffic Monitoring Panels
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Conceptual multi-channel ingestion layout linking road segments to CV detection modules.
                  </p>
                </div>
                <Link
                  to="/monitoring"
                  className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1"
                >
                  <span>Open CCTV Matrix</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {camerasData.map((cam) => (
                  <div key={cam.id} className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/60 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono-tech font-bold text-[#142338]">{cam.name}</span>
                      <span
                        className={`text-[10px] font-mono-tech font-semibold px-2 py-0.5 rounded border ${
                          cam.activeEventsCount > 0
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {cam.activeEventsCount} sample alerts
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#142338]">{cam.label}</div>
                    <div className="text-[11px] text-[#64748B] truncate">{cam.latestEvent}</div>
                    <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[10px] font-mono-tech text-[#64748B]">
                      <span className="inline-flex items-center gap-1">
                        <Activity className="w-3 h-3 text-[#2563EB]" />
                        {cam.activeVehicles} tracked
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Gauge className="w-3 h-3 text-[#64748B]" />
                        {cam.fps} FPS
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "distribution" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
              <div>
                <h3 className="text-sm font-bold text-[#142338] mb-1">
                  Sample Risk Category Distribution
                </h3>
                <p className="text-xs text-[#64748B] mb-4">
                  Illustrative breakdown of detected risk categories across the prototype pipeline.
                </p>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analyticsData.eventsByType} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                      <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="count" name="Sample Count" fill="#2563EB" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="text-[11px] font-mono-tech font-bold uppercase tracking-wider text-[#64748B]">
                  Implemented CV Prototype Pipelines
                </div>
                {[
                  {
                    title: "Detection & Multi-Object Tracking",
                    desc: "YOLOv8 detection + ByteTrack trajectory history (`src/detect.py`, `src/track.py`)",
                    Icon: Layers,
                  },
                  {
                    title: "Wrong-Side Vector Analysis",
                    desc: "Displacement & angular flow tolerance gating (`src/wrong_side.py`)",
                    Icon: AlertTriangle,
                  },
                  {
                    title: "ROI-Gated Blockage Detection",
                    desc: "Stationary dwell persistence inside active lane polygons (`src/blockage.py`)",
                    Icon: MapPin,
                  },
                  {
                    title: "Road Surface & Speed Hazards",
                    desc: "Potholes, uneven road roughness, water logging & speed radar (`src/road_hazards.py`)",
                    Icon: Gauge,
                  },
                ].map(({ title, desc, Icon }) => (
                  <div key={title} className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-2.5">
                    <Icon className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-[#142338]">{title}</div>
                      <div className="text-[11px] text-[#64748B] mt-0.5">{desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
