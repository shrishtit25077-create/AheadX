import React, { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import {
  Map,
  Compass,
  Video,
  AlertTriangle,
  BarChart3,
  Cpu,
  X,
  ArrowLeft,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

function SidebarContent({
  collapsed = false,
  onToggleCollapse,
  onClose,
  openIncidentsCount = 12,
}) {
  const navGroups = [
    {
      label: "OVERVIEW",
      items: [
        { to: "/dashboard", label: "Command Center", icon: Compass },
        { to: "/risk-map", label: "Spatial Risk Map", icon: Map },
      ],
    },
    {
      label: "MONITORING",
      items: [
        { to: "/monitoring", label: "CCTV Matrix", badge: "6", icon: Video },
        {
          to: "/incidents",
          label: "Incident Triage",
          badge: String(openIncidentsCount),
          icon: AlertTriangle,
        },
      ],
    },
    {
      label: "INTELLIGENCE",
      items: [{ to: "/analytics", label: "Intelligence Reports", icon: BarChart3 }],
    },
  ];

  return (
    <div className="flex flex-col justify-between h-full bg-white">
      <div>
        {/* Brand Header */}
        <div
          className={`h-14 px-4 border-b border-[#E8EBEA] flex items-center ${
            collapsed ? "justify-center" : "justify-between"
          }`}
        >
          {!collapsed && (
            <Link to="/" onClick={onClose} className="flex items-center gap-1 shrink-0">
              <span className="text-lg font-extrabold tracking-tight text-[#111820] font-display">
                AHEADX<span className="text-[#15966B]">.</span>
              </span>
            </Link>
          )}

          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden lg:inline-flex p-1.5 rounded-md text-[#737D87] hover:text-[#111820] hover:bg-[#F7F8F7] transition-colors"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          )}

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="lg:hidden p-1.5 rounded-md text-[#737D87] hover:text-[#111820] hover:bg-[#F7F8F7]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sectioned Navigation */}
        <div className="px-2.5 py-5 space-y-5">
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              {!collapsed && (
                <div className="px-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#737D87]">
                  {group.label}
                </div>
              )}
              <nav className="space-y-0.5" aria-label={group.label}>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={onClose}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center ${
                          collapsed ? "justify-center px-2" : "justify-between px-3"
                        } py-2 rounded-md text-[13px] transition-colors ${
                          isActive
                            ? "bg-[#15966B]/10 text-[#15966B] font-semibold"
                            : "text-[#737D87] hover:text-[#111820] hover:bg-[#F7F8F7] font-medium"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              className={`w-4 h-4 shrink-0 ${
                                isActive ? "text-[#15966B]" : "text-[#737D87]"
                              }`}
                            />
                            {!collapsed && <span className="truncate">{item.label}</span>}
                          </div>
                          {!collapsed && item.badge && (
                            <span
                              className={`text-[10px] font-mono-tech px-1.5 py-0.5 rounded ${
                                isActive
                                  ? "bg-[#15966B]/15 text-[#15966B]"
                                  : "bg-[#F7F8F7] text-[#737D87]"
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>
      </div>

      {/* SYSTEM Status Footer */}
      <div className="border-t border-[#E8EBEA] p-3 space-y-2.5">
        {!collapsed && (
          <div className="px-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#737D87]">
            SYSTEM
          </div>
        )}

        {!collapsed ? (
          <div className="rounded-md bg-[#F7F8F7] border border-[#E8EBEA] p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#111820]">
                <Cpu className="w-3.5 h-3.5 text-[#15966B]" />
                <span>CV Pipeline Status</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-[#15966B]" />
            </div>
            <div className="space-y-1 text-[11px] font-mono-tech text-[#737D87] pt-1.5 border-t border-[#E8EBEA]">
              <div className="flex justify-between">
                <span>Model</span>
                <span className="text-[#111820]">YOLOv8 + ByteTrack</span>
              </div>
              <div className="flex justify-between">
                <span>Data Mode</span>
                <span className="text-[#111820]">Illustrative Sample</span>
              </div>
              <div className="flex justify-between">
                <span>Pilot</span>
                <span className="text-[#737D87]">Not Started</span>
              </div>
            </div>
          </div>
        ) : (
          <div
            title="CV Pipeline Status: YOLOv8 + ByteTrack (Illustrative Sample)"
            className="flex justify-center py-1 text-[#15966B]"
          >
            <Cpu className="w-4 h-4" />
          </div>
        )}

        <Link
          to="/"
          onClick={onClose}
          title={collapsed ? "Overview Website" : undefined}
          className={`flex items-center ${
            collapsed ? "justify-center" : "gap-2 px-2"
          } py-1.5 rounded-md text-xs font-medium text-[#737D87] hover:text-[#111820] hover:bg-[#F7F8F7] transition-colors`}
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
          {!collapsed && <span>Overview Website</span>}
        </Link>
      </div>
    </div>
  );
}

export default function Sidebar({ isOpen = false, onClose, openIncidentsCount = 12 }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      <aside
        className={`hidden lg:flex ${
          collapsed ? "w-16" : "w-60"
        } border-r border-[#E8EBEA] flex-col shrink-0 h-screen sticky top-0 z-20 bg-white transition-[width] duration-200`}
      >
        <SidebarContent
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((v) => !v)}
          openIncidentsCount={openIncidentsCount}
        />
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#111820]/50"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[82vw] border-r border-[#E8EBEA] h-full z-10 shadow-xl bg-white">
            <SidebarContent onClose={onClose} openIncidentsCount={openIncidentsCount} />
          </aside>
        </div>
      )}
    </>
  );
}
