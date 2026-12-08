import React, { useState, Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import LandingPage from "./pages/LandingPage";

const CommandCenter = lazy(() => import("./pages/CommandCenter"));
const LiveMonitoring = lazy(() => import("./pages/LiveMonitoring"));
const Incidents = lazy(() => import("./pages/Incidents"));
const RiskMap = lazy(() => import("./pages/RiskMap"));
const Analytics = lazy(() => import("./pages/Analytics"));

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-24 text-xs font-mono-tech text-[#6B7280]">
      Loading workspace module...
    </div>
  );
}

function PlatformLayout({
  children,
  fullBleed = false,
  selectedCorridorId,
  onSelectCorridor,
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-[#F7F8F7] text-[#111820] font-sans selection:bg-[#15966B] selection:text-white">
      <Sidebar isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onToggleMobileNav={() => setMobileNavOpen(true)}
          selectedCorridorId={selectedCorridorId}
          onSelectCorridor={onSelectCorridor}
        />
        <main className={fullBleed ? "flex-1 flex flex-col min-h-0" : "flex-1 p-4 sm:p-6 lg:p-8"}>
          <Suspense fallback={<PageLoader />}>{children}</Suspense>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const [selectedCorridorId, setSelectedCorridorId] = useState("all");

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/dashboard"
          element={
            <PlatformLayout
              fullBleed
              selectedCorridorId={selectedCorridorId}
              onSelectCorridor={setSelectedCorridorId}
            >
              <CommandCenter
                selectedCorridorId={selectedCorridorId}
                onSelectCorridor={setSelectedCorridorId}
              />
            </PlatformLayout>
          }
        />
        <Route
          path="/risk-map"
          element={
            <PlatformLayout
              fullBleed
              selectedCorridorId={selectedCorridorId}
              onSelectCorridor={setSelectedCorridorId}
            >
              <RiskMap
                selectedCorridorId={selectedCorridorId}
                onSelectCorridor={setSelectedCorridorId}
              />
            </PlatformLayout>
          }
        />
        <Route
          path="/monitoring"
          element={
            <PlatformLayout
              selectedCorridorId={selectedCorridorId}
              onSelectCorridor={setSelectedCorridorId}
            >
              <LiveMonitoring />
            </PlatformLayout>
          }
        />
        <Route
          path="/incidents"
          element={
            <PlatformLayout
              selectedCorridorId={selectedCorridorId}
              onSelectCorridor={setSelectedCorridorId}
            >
              <Incidents />
            </PlatformLayout>
          }
        />
        <Route
          path="/analytics"
          element={
            <PlatformLayout
              selectedCorridorId={selectedCorridorId}
              onSelectCorridor={setSelectedCorridorId}
            >
              <Analytics />
            </PlatformLayout>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
