import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Shield,
  Menu,
  X,
  ArrowRight,
  Cpu,
  Brain,
  BarChart3,
  Radar,
  Network,
  Building2,
  Truck,
  Navigation,
  CheckCircle2,
  Send,
  Layers,
} from "lucide-react";
import ProductShowcase, { HeroInterfacePreview } from "../components/landing/ProductShowcase";
import { progressMilestones } from "../data/mockData";

const PROBLEM_ITEMS = [
  {
    num: "01",
    title: "Delayed Incident Response",
    desc: "Manual CCTV review and reactive dispatch slow down hazard identification when every minute impacts corridor safety.",
  },
  {
    num: "02",
    title: "Limited Real-Time Visibility",
    desc: "Road operators often lack continuous automated insight into emerging lane blockages, wrong-way movement, or surface deterioration.",
  },
  {
    num: "03",
    title: "Fragmented Safety Information",
    desc: "Camera feeds, road-condition logs, and traffic flow counts remain siloed rather than unified into one operational picture.",
  },
  {
    num: "04",
    title: "Difficulty Identifying High-Risk Locations",
    desc: "Without spatial risk clustering, recurring conflict zones and seasonal water-logging points stay hard to prioritize.",
  },
  {
    num: "05",
    title: "Reactive Decision-Making",
    desc: "Safety teams frequently respond after congestion or collisions occur instead of anticipating where risk is building.",
  },
];

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Road Data",
    short: "Traffic feeds, geometry & corridor context",
    detail:
      "Ingests roadside camera streams, lane boundaries, and corridor metadata to establish baseline flow conditions.",
  },
  {
    step: "02",
    title: "Computer Vision & AI Analysis",
    short: "Object detection & trajectory tracking",
    detail:
      "Applies YOLOv8 detection and ByteTrack multi-object tracking to observe vehicle classes, positions, and motion vectors.",
  },
  {
    step: "03",
    title: "Risk Identification",
    short: "Anomaly & hazard pattern detection",
    detail:
      "Flags opposing-direction travel, prolonged lane stoppages inside road ROIs, surface defects, water pooling, and speed anomalies.",
  },
  {
    step: "04",
    title: "Predictive Insights",
    short: "Corridor clustering & trend modeling",
    detail:
      "Intended to correlate recurring spatial anomalies and time windows into proactive road-risk indicators before incidents escalate.",
  },
  {
    step: "05",
    title: "Actionable Decisions",
    short: "Prioritized intelligence for safety teams",
    detail:
      "Delivers structured event context, hotspot rankings, and route-risk visibility to guide preventive interventions.",
  },
];

const SOLUTION_SEGMENTS = [
  {
    id: "government",
    label: "Government & Traffic Authorities",
    badge: "Primary Segment · Intended Application",
    Icon: Building2,
    headline: "Corridor-wide risk visibility for public traffic agencies",
    summary:
      "Designed to help municipal and highway authorities locate recurring conflict zones, monitor directional violations, and prioritize infrastructure interventions with evidence.",
    capabilities: [
      "Identify high-risk road locations and recurring hazard zones",
      "Understand directional traffic patterns and lane-level bottlenecks",
      "Support evidence-based infrastructure and safety planning",
      "Improve continuous road-safety monitoring across corridors",
    ],
    ctaLabel: "Discuss Government Partnership",
    inquiryType: "Government Partnership",
  },
  {
    id: "fleet",
    label: "Fleet Operators",
    badge: "Enterprise Segment · Intended Application",
    Icon: Truck,
    headline: "Route-level risk awareness for commercial transport",
    summary:
      "Built to surface corridor hazards—such as frequent lane blockages, severe surface degradation, and water logging—along high-exposure freight and transit routes.",
    capabilities: [
      "Understand route-related road and surface risks prior to dispatch",
      "Support safer, more predictable fleet routing and scheduling",
      "Improve risk visibility across recurring highway corridors",
    ],
    ctaLabel: "Explore Fleet Partnership",
    inquiryType: "Fleet Partnership",
  },
  {
    id: "users",
    label: "Individual Road Users",
    badge: "Secondary Segment · Planned Capability",
    Icon: Navigation,
    headline: "Clearer road-risk context for everyday journeys",
    summary:
      "Intended to translate corridor risk intelligence into timely hazard awareness so drivers and commuters can make safer travel decisions.",
    capabilities: [
      "Access relevant road-risk and hazard information along routes",
      "Make more informed timing and corridor travel decisions",
    ],
    ctaLabel: "Request Product Updates",
    inquiryType: "Product Demonstration",
  },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePipelineIdx, setActivePipelineIdx] = useState(0);
  const [activeSegmentId, setActiveSegmentId] = useState("government");

  const [formData, setFormData] = useState({
    name: "",
    organization: "",
    email: "",
    audience: "Product Demonstration",
    message: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [formSubmitted, setFormSubmitted] = useState(false);

  const navLinks = [
    { href: "#about", label: "About" },
    { href: "#solution", label: "Pipeline" },
    { href: "#technology", label: "Technology" },
    { href: "#solutions", label: "Solutions" },
    { href: "#showcase", label: "Showcase" },
    { href: "#contact", label: "Contact" },
  ];

  const activeSegment =
    SOLUTION_SEGMENTS.find((s) => s.id === activeSegmentId) || SOLUTION_SEGMENTS[0];

  const selectInquiryType = (audienceLabel) => {
    setFormData((prev) => ({ ...prev, audience: audienceLabel }));
    setFormSubmitted(false);
    const el = document.getElementById("contact");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const errors = {};
    if (!formData.name.trim()) errors.name = "Please enter your name.";
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Please enter a valid email address.";
    }
    if (!formData.organization.trim()) {
      errors.organization = "Please enter your organization or role.";
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      errors.message = "Please share a short note (at least 10 characters).";
    }

    setFormErrors(errors);
    if (Object.keys(errors).length === 0) {
      setFormSubmitted(true);
    }
  };

  return (
    <div id="top" className="min-h-screen bg-[#F7F8F7] text-[#111820] flex flex-col">
      {/* Compact Sticky Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-1 shrink-0">
            <span className="font-extrabold text-lg tracking-tight text-[#111820] font-display">
              AHEADX<span className="text-[#15966B]">.</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#64748B]" aria-label="Primary">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-[#142338] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <Link
              to="/dashboard"
              className="px-3.5 py-2 rounded-lg text-xs font-semibold text-[#142338] border border-[#E2E8F0] hover:bg-[#F8FAFC] transition"
            >
              Open Prototype
            </Link>
            <a
              href="#contact"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition"
            >
              Request a Demo
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 rounded-lg text-[#64748B] hover:text-[#142338] hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-1.5">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-[#142338] hover:bg-[#F8FAFC]"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-3 flex flex-col gap-2 border-t border-[#E2E8F0]">
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-lg text-xs font-semibold border border-[#E2E8F0] text-[#142338]"
              >
                Open Interactive Prototype
              </Link>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#2563EB] text-white"
              >
                Request a Demo
              </a>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="bg-white border-b border-[#E2E8F0] bg-grid-subtle">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF2FF] border border-blue-200 text-[#2563EB] text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                <span>Predictive Road-Risk Intelligence</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold text-[#142338] tracking-tight leading-[1.08]">
                Anticipate Road Risks. Build Safer Journeys.
              </h1>

              <p className="text-base sm:text-lg text-[#64748B] leading-relaxed">
                Transforming road data into actionable intelligence through AI-powered traffic analysis and predictive road-risk insights.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition"
                >
                  <span>Explore the Platform</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white hover:bg-[#F8FAFC] text-[#142338] border border-[#E2E8F0] hover:border-slate-300 text-sm font-semibold transition"
                >
                  <span>Partner With Us</span>
                </a>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#64748B]">
                <span>18 stakeholder interviews conducted</span>
                <span className="hidden sm:inline text-slate-300">·</span>
                <span>Concept &amp; CV prototype stage</span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <HeroInterfacePreview />
            </div>
          </div>
        </section>

        {/* 2. ABOUT & PROBLEM — Asymmetric Split-Screen Editorial List */}
        <section id="about" className="py-16 sm:py-24 bg-[#F8FAFC] border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Sticky Editorial Summary */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
              <span className="text-xs font-bold font-mono-tech uppercase tracking-wider text-[#2563EB]">
                Why AheadX Exists
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#142338] tracking-tight leading-snug">
                Prevent incidents instead of only reacting to them.
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                Road-safety operations today rely heavily on post-incident reporting and manual camera monitoring. AheadX bridges raw road feeds and predictive safety intelligence—turning fragmented observations into clear operational context.
              </p>

              {/* Compact Contrast Table */}
              <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden text-xs">
                <div className="grid grid-cols-2 bg-[#F8FAFC] border-b border-[#E2E8F0] font-semibold text-[#142338]">
                  <div className="px-4 py-2.5 border-r border-[#E2E8F0]">Reactive Approach</div>
                  <div className="px-4 py-2.5 text-[#2563EB]">AheadX Direction</div>
                </div>
                {[
                  ["Post-incident review", "Early hazard & anomaly flagging"],
                  ["Siloed camera feeds", "Unified spatial corridor view"],
                  ["Manual bottleneck spotting", "Automated trajectory & risk analysis"],
                ].map(([left, right]) => (
                  <div key={left} className="grid grid-cols-2 border-t border-[#E2E8F0]">
                    <div className="px-4 py-2.5 border-r border-[#E2E8F0] text-[#64748B]">{left}</div>
                    <div className="px-4 py-2.5 font-medium text-[#142338] bg-[#EAF2FF]/40">{right}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Hairline Editorial List */}
            <div className="lg:col-span-7 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0] bg-white rounded-xl px-6 sm:px-8">
              {PROBLEM_ITEMS.map((item) => (
                <div key={item.num} className="py-6 flex flex-col sm:flex-row sm:items-baseline gap-3 sm:gap-6">
                  <span className="text-xs font-mono-tech font-bold text-[#2563EB] shrink-0">
                    {item.num}
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-[#142338]">{item.title}</h3>
                    <p className="text-sm text-[#64748B] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. HOW AHEADX WORKS & SOLUTION — Dark Navy Architectural Section (#101F33) */}
        <section id="solution" className="py-16 sm:py-24 bg-[#101F33] text-white bg-grid-navy">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <span className="text-xs font-mono-tech font-semibold uppercase tracking-wider text-blue-400">
                  From Road Data to Road Intelligence
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Five stages from raw road observation to proactive safety decisions.
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md leading-relaxed">
                Detection and tracking modules are implemented as technical prototypes; predictive corridor risk modeling is under active development.
              </p>
            </div>

            {/* Horizontal Connected Pipeline Diagram */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {PIPELINE_STEPS.map((item, idx) => {
                const active = activePipelineIdx === idx;
                return (
                  <button
                    type="button"
                    key={item.step}
                    onClick={() => setActivePipelineIdx(idx)}
                    className={`p-4 rounded-xl border text-left transition flex flex-col justify-between ${
                      active
                        ? "bg-[#2563EB] border-blue-400 text-white"
                        : "bg-[#0B1626] border-slate-700/80 text-slate-200 hover:border-slate-500"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span
                          className={`text-[11px] font-mono-tech font-bold ${
                            active ? "text-blue-100" : "text-blue-400"
                          }`}
                        >
                          STAGE {item.step}
                        </span>
                        {idx < PIPELINE_STEPS.length - 1 && (
                          <ArrowRight
                            className={`w-3.5 h-3.5 hidden lg:block ${
                              active ? "text-white" : "text-slate-500"
                            }`}
                          />
                        )}
                      </div>
                      <div className="text-sm font-bold">{item.title}</div>
                      <div className={`text-xs mt-1 ${active ? "text-blue-100" : "text-slate-400"}`}>
                        {item.short}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Stage Inspector + Capability Matrix */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-5 rounded-xl bg-[#0B1626] border border-slate-700/80 p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <span className="text-[11px] font-mono-tech font-semibold uppercase tracking-wider text-blue-400">
                    Stage {PIPELINE_STEPS[activePipelineIdx].step} Specification
                  </span>
                  <h3 className="text-lg font-bold text-white">
                    {PIPELINE_STEPS[activePipelineIdx].title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {PIPELINE_STEPS[activePipelineIdx].detail}
                  </p>
                </div>
                <Link
                  to="/monitoring"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300"
                >
                  <span>Inspect CV sample outputs</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    title: "Road-Risk Identification",
                    desc: "Automated prototype pipelines for wrong-way vehicles, stationary blockages, potholes, uneven surfaces, and water pooling.",
                    tag: "Prototype Built",
                  },
                  {
                    title: "Traffic Pattern Analysis",
                    desc: "Trajectory vector calculation and optical speed estimation across monitored carriageway regions.",
                    tag: "Prototype Built",
                  },
                  {
                    title: "Intelligent Monitoring",
                    desc: "Structured operator review interface linking camera channels, risk timelines, and zone maps.",
                    tag: "Prototype Built",
                  },
                  {
                    title: "Predictive Risk Insights",
                    desc: "Planned scoring models to surface high-risk windows and corridor hotspots before incidents escalate.",
                    tag: "Planned / R&D",
                  },
                ].map((cap) => (
                  <div
                    key={cap.title}
                    className="rounded-xl bg-[#0B1626]/80 border border-slate-800 p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-white">{cap.title}</h4>
                      <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 shrink-0">
                        {cap.tag}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{cap.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. TECHNOLOGY — Asymmetric Bento Grid */}
        <section id="technology" className="py-16 sm:py-24 bg-white border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl space-y-2.5">
              <span className="text-xs font-mono-tech font-bold uppercase tracking-wider text-[#2563EB]">
                Technology Stack
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#142338] tracking-tight">
                Engineered for Interpretability and Corridor Scale
              </h2>
              <p className="text-sm sm:text-base text-[#64748B]">
                Practical computer vision and spatial analytics designed to work alongside existing traffic infrastructure.
              </p>
            </div>

            {/* Asymmetric Bento Top Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Featured 7-col CV & Trajectory Bento */}
              <div className="lg:col-span-7 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 flex flex-col justify-between space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#2563EB]">
                      <Cpu className="w-4 h-4" />
                      <span>Computer Vision &amp; Trajectory Tracking</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#142338]">
                      ROI-Gated Detection &amp; Motion Vector Analysis
                    </h3>
                    <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed max-w-xl">
                      Combines YOLOv8 object detection with ByteTrack persistent IDs to measure vehicle displacement vectors against configured road flow and polygonal lane regions of interest (ROI).
                    </p>
                  </div>
                </div>

                {/* Clean Technical Schematic SVG */}
                <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
                  <svg
                    viewBox="0 0 520 110"
                    className="w-full h-24"
                    role="img"
                    aria-label="Schematic illustrating road ROI polygon gating and opposing trajectory detection"
                  >
                    {/* Road ROI Polygon */}
                    <polygon
                      points="40,22 480,22 500,88 20,88"
                      fill="#EAF2FF"
                      stroke="#2563EB"
                      strokeWidth="1.5"
                      strokeDasharray="5 4"
                    />
                    <text x="32" y="15" fontSize="9" fill="#64748B" fontFamily="JetBrains Mono, monospace">
                      MONITORED ROAD ROI POLYGON
                    </text>

                    {/* Normal Flow Vector */}
                    <rect x="90" y="34" width="54" height="20" rx="4" fill="#FFFFFF" stroke="#059669" strokeWidth="1.5" />
                    <line x1="144" y1="44" x2="210" y2="44" stroke="#059669" strokeWidth="2" />
                    <polygon points="210,40 218,44 210,48" fill="#059669" />
                    <text x="95" y="47" fontSize="9" fill="#142338" fontFamily="JetBrains Mono, monospace">
                      ID #41
                    </text>

                    {/* Wrong-Side Vector */}
                    <rect x="336" y="56" width="58" height="22" rx="4" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.5" />
                    <line x1="336" y1="67" x2="270" y2="67" stroke="#DC2626" strokeWidth="2" />
                    <polygon points="270,63 262,67 270,71" fill="#DC2626" />
                    <text x="342" y="70" fontSize="9" fill="#991B1B" fontFamily="JetBrains Mono, monospace">
                      ID #185
                    </text>
                  </svg>
                </div>
              </div>

              {/* Right 5-col Stacked Capabilities */}
              <div className="lg:col-span-5 flex flex-col gap-5">
                <div className="flex-1 rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#EAF2FF] text-[#2563EB] flex items-center justify-center">
                    <Brain className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold text-[#142338]">AI &amp; Machine Learning</h3>
                  <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                    Combines visual inference with spatial tolerance thresholds to filter tracking jitter, roadside parking, and brief slowdowns from true safety hazards.
                  </p>
                </div>

                <div className="flex-1 rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#EAF2FF] text-[#2563EB] flex items-center justify-center">
                    <Radar className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold text-[#142338]">Risk Pattern Recognition</h3>
                  <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                    Detects multi-modal road risks: wrong-way driving, stationary blockages, pothole craters, uneven surfaces, water logging, and speed exceedances.
                  </p>
                </div>
              </div>
            </div>

            {/* Bento Bottom Strip (3 compact technical pillars) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  title: "Traffic Analytics",
                  desc: "Quantifies directional flow, stationary dwell times, vehicle class mix, and corridor speed patterns.",
                  Icon: BarChart3,
                },
                {
                  title: "Intelligent Transportation Systems",
                  desc: "Connects computer vision triggers to geospatial corridor checkpoints for authority triage workflows.",
                  Icon: Network,
                },
                {
                  title: "Modular Open Codebase",
                  desc: "Python CV pipelines (`src/`), lightweight API endpoints (`api/index.py`), and a responsive React frontend.",
                  Icon: Layers,
                },
              ].map(({ title, desc, Icon }) => (
                <div key={title} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/60 p-5 flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-lg bg-white border border-[#E2E8F0] text-[#2563EB] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#142338]">{title}</h3>
                    <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. SOLUTIONS / INTENDED APPLICATIONS — Split Interactive Selector */}
        <section id="solutions" className="py-16 sm:py-24 bg-[#F8FAFC] border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl space-y-2.5">
              <span className="text-xs font-mono-tech font-bold uppercase tracking-wider text-[#2563EB]">
                Intended Applications
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#142338] tracking-tight">
                Tailored Intelligence Across Road Stakeholders
              </h2>
              <p className="text-sm sm:text-base text-[#64748B]">
                Select a stakeholder group to inspect the intended workflows AheadX is designed to support.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Segment Selector */}
              <div className="lg:col-span-4 flex flex-col gap-2.5">
                {SOLUTION_SEGMENTS.map((seg, i) => {
                  const Icon = seg.Icon;
                  const active = seg.id === activeSegment.id;
                  return (
                    <button
                      type="button"
                      key={seg.id}
                      onClick={() => setActiveSegmentId(seg.id)}
                      className={`p-4 rounded-xl border text-left transition flex items-start gap-3.5 ${
                        active
                          ? "bg-white border-[#2563EB] ring-1 ring-[#2563EB]/20 shadow-xs"
                          : "bg-white/70 border-[#E2E8F0] hover:bg-white"
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          active
                            ? "bg-[#2563EB] text-white"
                            : "bg-[#EAF2FF] text-[#2563EB]"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] font-mono-tech font-semibold uppercase tracking-wider text-[#64748B]">
                          0{i + 1} · {seg.badge.split("·")[0].trim()}
                        </div>
                        <div className="text-sm font-bold text-[#142338] mt-0.5">{seg.label}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Active Segment Dossier */}
              <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-mono-tech font-semibold uppercase tracking-wider px-2.5 py-1 rounded bg-[#EAF2FF] text-[#2563EB] border border-blue-200">
                      {activeSegment.badge}
                    </span>
                    <span className="text-xs text-[#64748B] font-mono-tech">Target Workflow</span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold text-[#142338]">
                    {activeSegment.headline}
                  </h3>
                  <p className="text-sm text-[#64748B] leading-relaxed">{activeSegment.summary}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {activeSegment.capabilities.map((cap) => (
                      <div
                        key={cap}
                        className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-2.5 text-xs sm:text-sm text-[#142338]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{cap}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#64748B]">
                    Capabilities shown represent planned deployment applications.
                  </span>
                  <button
                    type="button"
                    onClick={() => selectInquiryType(activeSegment.inquiryType)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition"
                  >
                    <span>{activeSegment.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. PRODUCT VISUALIZATION / SHOWCASE */}
        <section id="showcase" className="py-16 sm:py-24 bg-white border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <span className="text-xs font-mono-tech font-bold uppercase tracking-wider text-[#2563EB]">
                  Product Visualisation
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#142338] tracking-tight">
                  Conceptual Traffic Intelligence Dashboard
                </h2>
                <p className="text-sm sm:text-base text-[#64748B]">
                  Explore how heatmaps, trend charts, risk categories, and sample camera pipelines come together inside the AheadX prototype.
                </p>
              </div>
              <Link
                to="/risk-map"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] shrink-0"
              >
                <span>Open Full Spatial Risk Map</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <ProductShowcase />
          </div>
        </section>

        {/* 7. PROGRESS & VALIDATION — Horizontal Milestone Track */}
        <section id="progress" className="py-16 sm:py-24 bg-[#EAF2FF]/50 border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <span className="text-xs font-mono-tech font-bold uppercase tracking-wider text-[#2563EB]">
                  Progress &amp; Validation
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#142338] tracking-tight">
                  Clear Separation Between Discovery, Prototype, and Pilot
                </h2>
              </div>
              <span className="text-xs font-mono-tech text-[#64748B] bg-white px-3 py-1.5 rounded-lg border border-[#E2E8F0] w-fit">
                Verified Current Stage · No Synthetic Metrics
              </span>
            </div>

            {/* Horizontal Stepper Track */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                {progressMilestones.map((item, idx) => {
                  const dotColor =
                    item.tone === "emerald"
                      ? "bg-emerald-600"
                      : item.tone === "blue"
                      ? "bg-[#2563EB]"
                      : "bg-slate-300";
                  const pillStyle =
                    item.tone === "emerald"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : item.tone === "blue"
                      ? "bg-[#EAF2FF] text-[#2563EB] border-blue-200"
                      : "bg-slate-100 text-[#64748B] border-[#E2E8F0]";

                  return (
                    <div key={item.phase} className="space-y-3">
                      <div className="flex items-center gap-3">
                        <span className={`w-3 h-3 rounded-full shrink-0 ${dotColor}`} />
                        <span className="text-[11px] font-mono-tech font-semibold uppercase tracking-wider text-[#64748B]">
                          0{idx + 1} · {item.phase}
                        </span>
                        <span className={`ml-auto text-[10px] font-mono-tech font-semibold px-2 py-0.5 rounded border ${pillStyle}`}>
                          {item.badge}
                        </span>
                      </div>
                      <div className="text-lg font-bold text-[#142338] pl-6">{item.status}</div>
                      <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed pl-6">
                        {item.summary}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 8. FINAL CTA & CONTACT — Dark Navy Contrast Section (#101F33) */}
        <section id="contact" className="py-16 sm:py-24 bg-[#101F33] text-white bg-grid-navy">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs font-mono-tech font-semibold uppercase tracking-wider text-blue-400">
                Partner With AheadX
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
                Let&apos;s Make Roads Safer Through Intelligence.
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Join us in building a future where road-safety decisions are driven by insight, not hindsight.
              </p>

              <div className="space-y-2.5 pt-2">
                <p className="text-[11px] font-mono-tech uppercase tracking-wider text-slate-400">
                  Select an engagement track
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Government Partnership",
                    "Fleet Partnership",
                    "Product Demonstration",
                  ].map((track) => (
                    <button
                      type="button"
                      key={track}
                      onClick={() => selectInquiryType(track)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition ${
                        formData.audience === track
                          ? "bg-[#2563EB] text-white border-blue-400"
                          : "bg-[#0B1626] text-slate-300 border-slate-700 hover:border-slate-500"
                      }`}
                    >
                      {track}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white text-[#142338] border border-[#E2E8F0] rounded-xl p-6 sm:p-8 shadow-xl">
              {formSubmitted ? (
                <div className="space-y-4 py-4">
                  <div className="w-11 h-11 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[#142338]">
                    Demo &amp; Partnership Request Prepared
                  </h3>
                  <p className="text-sm text-[#64748B] leading-relaxed">
                    Thank you, <strong className="text-[#142338]">{formData.name}</strong> ({formData.organization}). Your inquiry for{" "}
                    <strong className="text-[#142338]">{formData.audience}</strong> has been validated in this prototype interface.
                    Because AheadX is at the concept stage without a live CRM backend connected yet, you can explore the interactive prototype or review the repository on GitHub.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Link
                      to="/dashboard"
                      className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition"
                    >
                      Explore Prototype Workspace
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setFormSubmitted(false);
                        setFormData({
                          name: "",
                          organization: "",
                          email: "",
                          audience: formData.audience,
                          message: "",
                        });
                      }}
                      className="px-4 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#142338] hover:bg-[#F8FAFC] transition"
                    >
                      Submit Another Note
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-semibold text-[#142338] mb-1">
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Your name"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#142338] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                      />
                      {formErrors.name && (
                        <p className="text-xs text-rose-600 mt-1">{formErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-org" className="block text-xs font-semibold text-[#142338] mb-1">
                        Organization / Department *
                      </label>
                      <input
                        id="contact-org"
                        type="text"
                        value={formData.organization}
                        onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                        placeholder="Traffic Authority, Fleet Co., etc."
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#142338] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                      />
                      {formErrors.organization && (
                        <p className="text-xs text-rose-600 mt-1">{formErrors.organization}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-semibold text-[#142338] mb-1">
                        Work Email *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="name@organization.org"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#142338] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                      />
                      {formErrors.email && (
                        <p className="text-xs text-rose-600 mt-1">{formErrors.email}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-audience" className="block text-xs font-semibold text-[#142338] mb-1">
                        Inquiry Type
                      </label>
                      <select
                        id="contact-audience"
                        value={formData.audience}
                        onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#142338] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                      >
                        <option value="Government Partnership">Government Partnership</option>
                        <option value="Fleet Partnership">Fleet Partnership</option>
                        <option value="Product Demonstration">Product Demonstration</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-semibold text-[#142338] mb-1">
                      Road-Safety Context or Goals *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Share the corridors, fleet routes, or safety challenges you would like to discuss."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#142338] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                    />
                    {formErrors.message && (
                      <p className="text-xs text-rose-600 mt-1">{formErrors.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition inline-flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>Request Demo / Connect</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#0B1626] text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5 text-white">
              <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </div>
              <span className="font-bold text-lg font-display">AheadX</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 max-w-md leading-relaxed">
              AheadX — From Road Data to Road Intelligence. Predictive road-risk analytics and traffic safety software at concept and prototype stage.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white font-mono-tech">
              Navigation
            </h3>
            <ul className="space-y-2 text-xs">
              {navLinks.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="hover:text-white transition-colors">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white font-mono-tech">
              Prototype &amp; Code
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  Command Center Prototype
                </Link>
              </li>
              <li>
                <Link to="/risk-map" className="hover:text-white transition-colors">
                  Spatial Risk Map
                </Link>
              </li>
              <li>
                <Link to="/analytics" className="hover:text-white transition-colors">
                  Analytics Reports
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/shrishtit25077-create/AheadX"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  GitHub Repository
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <span>© 2026 AheadX. All rights reserved.</span>
            <span>AHEADX — SEE THE RISK. BEFORE THE ROAD DOES. · Illustrative prototype</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
