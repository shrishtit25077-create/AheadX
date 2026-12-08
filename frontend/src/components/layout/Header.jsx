import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bell, Menu, ArrowLeft, AlertTriangle, ShieldAlert, Info, MapPin } from "lucide-react";
import { riskMarkersData } from "../../data/mockData";

const ROUTE_TITLES = {
  "/dashboard": "Command Center",
  "/risk-map": "Spatial Risk Map",
  "/monitoring": "CCTV Matrix",
  "/incidents": "Incident Triage",
  "/analytics": "Intelligence Reports",
};

export default function Header({
  onToggleMobileNav,
  selectedCorridorId = "all",
  onSelectCorridor,
  incidents = [],
}) {
  const [timeStr, setTimeStr] = useState("");
  const [alertsOpen, setAlertsOpen] = useState(false);
  const { pathname } = useLocation();

  const workspaceTitle = ROUTE_TITLES[pathname] || "Command Center";
  const activeAlerts = incidents.filter((inc) => inc.status !== "Resolved");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }) + " IST"
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 15000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-14 bg-white border-b border-[#E8EBEA] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30 shrink-0">
      {/* Left: Mobile Trigger + Module Title + Corridor Selector + Prototype Indicator */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        {onToggleMobileNav && (
          <button
            type="button"
            onClick={onToggleMobileNav}
            aria-label="Open navigation menu"
            className="lg:hidden p-1.5 -ml-1 rounded-md text-[#737D87] hover:text-[#111820] hover:bg-[#F7F8F7]"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <span className="lg:hidden text-sm font-extrabold tracking-tight text-[#111820] font-display shrink-0">
          AHEADX<span className="text-[#15966B]">.</span>
        </span>
        <h1 className="hidden lg:block text-base font-bold text-[#111820] truncate font-display">
          {workspaceTitle}
        </h1>

        <div className="h-4 w-px bg-[#E8EBEA] hidden sm:block" />

        {onSelectCorridor && (
          <div className="hidden md:flex items-center gap-1.5 text-xs">
            <MapPin className="w-3.5 h-3.5 text-[#15966B] shrink-0" />
            <label htmlFor="header-corridor-select" className="sr-only">
              Select corridor sector
            </label>
            <select
              id="header-corridor-select"
              value={selectedCorridorId}
              onChange={(e) => onSelectCorridor(e.target.value)}
              className="bg-[#F7F8F7] border border-[#E8EBEA] rounded-md px-2.5 py-1 text-xs font-medium text-[#111820] focus:outline-none focus:border-[#15966B]"
            >
              <option value="all">All Sample Sectors ({riskMarkersData.length})</option>
              {riskMarkersData.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {zone.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono-tech font-medium px-2 py-0.5 rounded bg-[#15966B]/10 text-[#15966B]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#15966B]" />
          Illustrative Demo
        </span>
      </div>

      {/* Right: Current Time, Notifications, Overview Navigation */}
      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        <span className="hidden lg:inline text-xs font-mono-tech text-[#737D87]">
          {timeStr || "16:42 IST"}
        </span>

        <div className="relative">
          <button
            type="button"
            onClick={() => setAlertsOpen((prev) => !prev)}
            aria-label="Toggle alert notifications"
            aria-expanded={alertsOpen}
            className="relative p-2 rounded-md text-[#737D87] hover:text-[#111820] hover:bg-[#F7F8F7] transition-colors"
          >
            <Bell className="w-4 h-4" />
            {activeAlerts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#E5484D]" />
            )}
          </button>

          {alertsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E8EBEA] rounded-lg shadow-lg p-3 z-50">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#E8EBEA]">
                <span className="text-xs font-semibold text-[#111820]">Open Sample Alerts</span>
                <span className="text-[10px] font-mono-tech text-[#737D87]">
                  {activeAlerts.length} active
                </span>
              </div>
              <div className="space-y-1 max-h-64 overflow-y-auto">
                {activeAlerts.slice(0, 5).map((evt) => {
                  const isHigh = evt.severity === "High";
                  const isMed = evt.severity === "Medium";
                  return (
                    <Link
                      key={evt.id}
                      to="/incidents"
                      onClick={() => setAlertsOpen(false)}
                      className="flex items-start gap-2.5 p-2 rounded-md hover:bg-[#F7F8F7] transition-colors"
                    >
                      {isHigh ? (
                        <ShieldAlert className="w-3.5 h-3.5 text-[#E5484D] shrink-0 mt-0.5" />
                      ) : isMed ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-[#E6A23C] shrink-0 mt-0.5" />
                      ) : (
                        <Info className="w-3.5 h-3.5 text-[#3B82F6] shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#111820] truncate">
                            {evt.event}
                          </span>
                          <span className="text-[10px] font-mono-tech text-[#737D87] shrink-0">
                            {evt.time}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#737D87] truncate">
                          {evt.camera} · {evt.location}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
              <Link
                to="/incidents"
                onClick={() => setAlertsOpen(false)}
                className="mt-2 pt-2 border-t border-[#E8EBEA] block text-center text-xs font-semibold text-[#15966B] hover:underline"
              >
                Open Incident Triage →
              </Link>
            </div>
          )}
        </div>

        <Link
          to="/"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-[#111820] bg-[#F7F8F7] hover:bg-[#E8EBEA]/70 border border-[#E8EBEA] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Overview</span>
        </Link>
      </div>
    </header>
  );
}
