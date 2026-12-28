"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  MapPin,
  ShieldCheck,
  AlertTriangle,
  Plus,
  X,
  Navigation,
  Sun,
  Users,
  BookmarkCheck,
  Info,
  Train,
  Shield,
  Cross,
  Sparkles,
} from "lucide-react";
import type {
  IncidentCategory,
  PhysicalIncident,
  RouteComparison,
  SafetyCheckpoint,
} from "@/lib/types";
import { MAP_AREAS, ROUTE_PRESETS } from "@/lib/safety-data";
import { AnimatedGauge, SPRING_TACTILE } from "@/components/ui/MotionPrimitives";

function buildPathD(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  return points.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
}

export default function PhysicalSafetyPage() {
  const [incidents, setIncidents] = useState<PhysicalIncident[]>([]);
  const [checkpoints, setCheckpoints] = useState<SafetyCheckpoint[]>([]);
  const [comparison, setComparison] = useState<RouteComparison | null>(null);
  const [selectedScenario, setSelectedScenario] = useState<string>(ROUTE_PRESETS[0].id);
  const [activeLayer, setActiveLayer] = useState<"both" | "safer" | "fastest">("both");
  const [selectedIncident, setSelectedIncident] = useState<PhysicalIncident | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [routeSavedNotice, setRouteSavedNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Incident form state
  const [formTitle, setFormTitle] = useState("");
  const [formCategory, setFormCategory] = useState<IncidentCategory>("Poor Lighting");
  const [formSeverity, setFormSeverity] = useState(7);
  const [formArea, setFormArea] = useState("Sector 18 Underpass");
  const [formCoords, setFormCoords] = useState({ x: 380, y: 270 });
  const [formLighting, setFormLighting] = useState<"Well-Lit" | "Dim" | "Dark">("Dark");
  const [formCrowd, setFormCrowd] = useState<"High" | "Moderate" | "Low">("Low");
  const [formDesc, setFormDesc] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const loadData = useCallback(async (scenarioId: string) => {
    try {
      const [incRes, routeRes] = await Promise.all([
        fetch("/api/incidents"),
        fetch(`/api/routes?scenarioId=${encodeURIComponent(scenarioId)}`),
      ]);
      const incJson = await incRes.json();
      const routeJson = await routeRes.json();
      setIncidents(incJson.incidents || []);
      setCheckpoints(incJson.checkpoints || []);
      setComparison(routeJson.comparison || null);
      if (incJson.incidents?.length && !selectedIncident) {
        setSelectedIncident(incJson.incidents[0]);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedIncident]);

  useEffect(() => {
    loadData(selectedScenario);
  }, [selectedScenario, loadData]);

  const handleScenarioChange = async (scenarioId: string) => {
    setSelectedScenario(scenarioId);
    const res = await fetch(`/api/routes?scenarioId=${encodeURIComponent(scenarioId)}`);
    const json = await res.json();
    setComparison(json.comparison || null);
  };

  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 620);
    setFormCoords({
      x: Math.max(40, Math.min(960, x)),
      y: Math.max(40, Math.min(580, y)),
    });
    if (!drawerOpen) {
      setDrawerOpen(true);
    }
  };

  const handleSubmitIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formDesc.trim()) return;
    setSubmitting(true);
    setSubmitSuccess(null);
    try {
      const res = await fetch("/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formTitle,
          category: formCategory,
          severity: formSeverity,
          area: formArea,
          x: formCoords.x,
          y: formCoords.y,
          lightingLevel: formLighting,
          crowdDensity: formCrowd,
          description: formDesc,
        }),
      });
      const json = await res.json();
      if (res.ok && json.incident) {
        setSelectedIncident(json.incident);
        setFormTitle("");
        setFormDesc("");
        setSubmitSuccess(
          "Report added to live safety mesh & Intelligence Engine. Route scores recalculated."
        );
        await loadData(selectedScenario);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveRoute = async () => {
    if (!comparison) return;
    const res = await fetch("/api/routes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        origin: comparison.origin,
        destination: comparison.destination,
        safetyScore: comparison.safer.safetyScore,
        durationMin: comparison.safer.durationMin,
      }),
    });
    if (res.ok) {
      setRouteSavedNotice("Safer corridor saved to your Personal Dashboard.");
      setTimeout(() => setRouteSavedNotice(null), 3500);
    }
  };

  const fastestD = useMemo(
    () => (comparison ? buildPathD(comparison.fastest.waypoints) : ""),
    [comparison]
  );
  const saferD = useMemo(
    () => (comparison ? buildPathD(comparison.safer.waypoints) : ""),
    [comparison]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Clearly Labeled Simulated Banner */}
      <div className="rounded-2xl border border-[#DCAB6B]/35 bg-[#6E0D25]/25 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#FFFFB3]/90">
          <Info className="w-4 h-4 text-[#DCAB6B] shrink-0" />
          <span>
            <strong className="text-[#DCAB6B]">Sample / Simulated Safety Data</strong> — Interactive
            city safety corridor combines pre-seeded baselines with live reports you submit in
            this session.
          </span>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="btn-gold px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Report Safety Issue</span>
        </button>
      </div>

      {/* Header & Preset Commuter Scenarios */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2">
          <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#DCAB6B]">
            Pillar 01 • Physical Safety Intelligence
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#FFFFB3]">
            Safe-Haven Corridor &amp; Route Discovery
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {ROUTE_PRESETS.map((preset) => {
            const active = selectedScenario === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleScenarioChange(preset.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border ${
                  active
                    ? "bg-gradient-to-r from-[#DCAB6B] to-[#FFFFB3] text-[#0B0406] border-[#FFFFB3]"
                    : "glass-regal text-[#FFFFB3]/80 hover:border-[#DCAB6B]/60"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Interactive City Map + Route Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Vector Safety Map */}
        <div className="lg:col-span-8 glass-regal rounded-3xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-mono-tech text-[#DCAB6B]">
              <Navigation className="w-4 h-4" />
              <span>
                {comparison
                  ? `${comparison.origin} → ${comparison.destination}`
                  : "Loading corridor..."}
              </span>
            </div>

            <div className="flex items-center gap-1.5 bg-[#0B0406] p-1 rounded-xl border border-[#774E24]/45">
              {(["both", "safer", "fastest"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setActiveLayer(mode)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-mono-tech uppercase transition-colors ${
                    activeLayer === mode
                      ? "bg-[#6E0D25] text-[#FFFFB3] border border-[#DCAB6B]/50"
                      : "text-[#FFFFB3]/60 hover:text-[#FFFFB3]"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-[#774E24]/45 bg-[#090305]">
            <svg
              viewBox="0 0 1000 620"
              onClick={handleMapClick}
              className="w-full h-auto cursor-crosshair select-none block"
            >
              <defs>
                <radialGradient id="heatCrimson" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#E11D48" stopOpacity="0.48" />
                  <stop offset="65%" stopColor="#6E0D25" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#6E0D25" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="safeGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFFFB3" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#DCAB6B" stopOpacity="0" />
                </radialGradient>
                <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Dark City District Grid */}
              <rect width="1000" height="620" fill="#0B0406" />
              {Array.from({ length: 12 }).map((_, i) => (
                <line
                  key={`vx-${i}`}
                  x1={i * 90}
                  y1={0}
                  x2={i * 90}
                  y2={620}
                  stroke="#774E24"
                  strokeOpacity="0.14"
                  strokeWidth="1"
                />
              ))}
              {Array.from({ length: 8 }).map((_, i) => (
                <line
                  key={`hy-${i}`}
                  x1={0}
                  y1={i * 85}
                  x2={1000}
                  y2={i * 85}
                  stroke="#774E24"
                  strokeOpacity="0.14"
                  strokeWidth="1"
                />
              ))}

              {/* Major City Arterials */}
              <path
                d="M 80 220 L 410 195 L 560 235 L 785 192 L 940 180"
                fill="none"
                stroke="#2A1219"
                strokeWidth="16"
                strokeLinecap="round"
              />
              <path
                d="M 180 220 L 345 268 L 490 295 L 695 210 L 820 375"
                fill="none"
                stroke="#240E14"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M 265 445 L 540 410 L 780 445 L 820 375"
                fill="none"
                stroke="#240E14"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M 425 120 L 410 195 L 430 345 L 490 520"
                fill="none"
                stroke="#2A1219"
                strokeWidth="13"
                strokeLinecap="round"
              />

              {/* District Labels */}
              <text x="115" y="160" fill="#DCAB6B" fillOpacity="0.35" fontSize="13" fontFamily="monospace">
                RAJIV CHOWK CORRIDOR
              </text>
              <text x="365" y="75" fill="#DCAB6B" fillOpacity="0.35" fontSize="13" fontFamily="monospace">
                NORTH CAMPUS ZONE
              </text>
              <text x="680" y="135" fill="#DCAB6B" fillOpacity="0.35" fontSize="13" fontFamily="monospace">
                INDIRA TECH PARK
              </text>
              <text x="515" y="485" fill="#DCAB6B" fillOpacity="0.35" fontSize="13" fontFamily="monospace">
                TRANSIT &amp; RING SECTOR
              </text>

              {/* Incident Heat Halos */}
              {incidents.map((inc) => (
                <circle
                  key={`heat-${inc.id}`}
                  cx={inc.x}
                  cy={inc.y}
                  r={38 + inc.severity * 4}
                  fill="url(#heatCrimson)"
                />
              ))}

              {/* Fastest Route (dashed crimson/amber) */}
              {comparison && (activeLayer === "both" || activeLayer === "fastest") && (
                <motion.path
                  key={`fast-${comparison.scenarioId}-${incidents.length}`}
                  d={fastestD}
                  fill="none"
                  stroke="#E11D48"
                  strokeWidth="4"
                  strokeDasharray="10 8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 0.9 }}
                  transition={{ duration: 1.1, ease: "easeOut" }}
                />
              )}

              {/* NirbhayaNet Safer Route (glowing burnished gold) */}
              {comparison && (activeLayer === "both" || activeLayer === "safer") && (
                <motion.path
                  key={`safe-${comparison.scenarioId}-${incidents.length}`}
                  d={saferD}
                  fill="none"
                  stroke="#FFFFB3"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#routeGlow)"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.35, ease: "easeOut" }}
                />
              )}

              {/* Safe-Haven Checkpoints */}
              {checkpoints.map((chk) => (
                <g key={chk.id}>
                  <circle cx={chk.x} cy={chk.y} r="22" fill="url(#safeGlow)" />
                  <circle
                    cx={chk.x}
                    cy={chk.y}
                    r="8"
                    fill="#0B0406"
                    stroke="#FFFFB3"
                    strokeWidth="2.5"
                  />
                  <circle cx={chk.x} cy={chk.y} r="3" fill="#DCAB6B" />
                  <text
                    x={chk.x + 12}
                    y={chk.y - 10}
                    fill="#FFFFB3"
                    fillOpacity="0.88"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {chk.name.split(" ").slice(0, 3).join(" ")}
                  </text>
                </g>
              ))}

              {/* Pulsing Incident Pins */}
              {incidents.map((inc) => {
                const isSelected = selectedIncident?.id === inc.id;
                const highRisk = inc.severity >= 8;
                return (
                  <g
                    key={inc.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedIncident(inc);
                    }}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={inc.x}
                      cy={inc.y}
                      r={isSelected ? 18 : 13}
                      fill={highRisk ? "#E11D48" : "#DCAB6B"}
                      fillOpacity="0.25"
                    >
                      <animate
                        attributeName="r"
                        values="10;20;10"
                        dur="2.4s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    <circle
                      cx={inc.x}
                      cy={inc.y}
                      r={isSelected ? 9 : 7}
                      fill={highRisk ? "#E11D48" : "#DCAB6B"}
                      stroke="#FFFFB3"
                      strokeWidth={isSelected ? "2.5" : "1.5"}
                    />
                    <text
                      x={inc.x}
                      y={inc.y + 3}
                      textAnchor="middle"
                      fill="#0B0406"
                      fontSize="8"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {inc.severity}
                    </text>
                  </g>
                );
              })}

              {/* Custom Pin Preview when Drawer Open */}
              {drawerOpen && (
                <g>
                  <circle
                    cx={formCoords.x}
                    cy={formCoords.y}
                    r="16"
                    fill="none"
                    stroke="#FFFFB3"
                    strokeDasharray="4 3"
                    strokeWidth="2"
                  />
                  <circle cx={formCoords.x} cy={formCoords.y} r="5" fill="#FFFFB3" />
                </g>
              )}
            </svg>

            {/* Legend Overlay */}
            <div className="px-4 py-2.5 bg-[#0B0406]/90 border-t border-[#774E24]/35 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono-tech">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5 text-[#FFFFB3]">
                  <span className="w-5 h-1 rounded bg-[#FFFFB3] inline-block" />
                  NirbhayaNet Safer Route
                </span>
                <span className="inline-flex items-center gap-1.5 text-rose-300">
                  <span className="w-5 h-1 border-t-2 border-dashed border-rose-500 inline-block" />
                  Fastest (Higher Risk)
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#DCAB6B]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FFFFB3] border border-[#DCAB6B] inline-block" />
                  24x7 Safe-Haven Hub
                </span>
              </div>
              <span className="text-[#FFFFB3]/55">Click map anywhere to pin a report</span>
            </div>
          </div>

          {/* Selected Incident Detail Bar */}
          {selectedIncident && (
            <div className="rounded-2xl border border-[#774E24]/45 bg-[#14060A]/85 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#6E0D25] text-[#FFFFB3] font-mono-tech text-[10px]">
                    SEV {selectedIncident.severity}/10
                  </span>
                  <span className="font-mono-tech text-xs text-[#DCAB6B]">
                    {selectedIncident.category} • {selectedIncident.area}
                  </span>
                  {!selectedIncident.isSimulated && (
                    <span className="px-2 py-0.5 rounded bg-[#FFFFB3]/15 text-[#FFFFB3] font-mono-tech text-[10px] border border-[#FFFFB3]/40">
                      LIVE SESSION REPORT
                    </span>
                  )}
                </div>
                <h3 className="font-display font-bold text-sm sm:text-base text-[#FFFFB3]">
                  {selectedIncident.title}
                </h3>
                <p className="text-xs text-[#FFFFB3]/70">{selectedIncident.description}</p>
              </div>
              <div className="flex sm:flex-col gap-3 shrink-0 font-mono-tech text-[11px] text-[#FFFFB3]/75">
                <span className="inline-flex items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-[#DCAB6B]" />
                  {selectedIncident.lightingLevel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#DCAB6B]" />
                  {selectedIncident.crowdDensity} Crowd
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Route Comparison & Safe-Haven Breakdown */}
        <div className="lg:col-span-4 space-y-5">
          {loading || !comparison ? (
            <div className="glass-regal rounded-3xl p-8 text-center text-sm text-[#FFFFB3]/70">
              Computing corridor safety scores...
            </div>
          ) : (
            <>
              {/* Safer Route Card */}
              <div className="glass-mahogany rounded-3xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[#FFFFB3]">
                    <ShieldCheck className="w-4 h-4 text-[#DCAB6B]" />
                    RECOMMENDED CORRIDOR
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFFFB3] text-[#0B0406] font-mono-tech text-[11px] font-bold">
                    +{comparison.safer.durationMin - comparison.fastest.durationMin} MIN SAFER
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <AnimatedGauge
                    value={comparison.safer.safetyScore}
                    label="Safety Index"
                    tone="safe"
                    size={126}
                  />
                  <div className="space-y-2 text-xs flex-1">
                    <div className="flex justify-between">
                      <span className="text-[#FFFFB3]/65">Duration</span>
                      <span className="font-mono-tech font-bold text-[#FFFFB3]">
                        {comparison.safer.durationMin} min ({comparison.safer.distanceKm} km)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#FFFFB3]/65">Lighting</span>
                      <span className="font-mono-tech font-bold text-[#DCAB6B]">
                        {comparison.safer.lightingScore}% Lit
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#FFFFB3]/65">Crowd Presence</span>
                      <span className="font-mono-tech font-bold text-[#FFFFB3]">
                        {comparison.safer.crowdScore}% Active
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#FFFFB3]/65">Safe-Havens</span>
                      <span className="font-mono-tech font-bold text-[#FFFFB3]">
                        {comparison.safer.checkpointCount} Hubs Passed
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#FFFFB3]/80 leading-relaxed">
                  {comparison.safer.summary}
                </p>

                <button
                  type="button"
                  onClick={handleSaveRoute}
                  className="w-full btn-gold py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2"
                >
                  <BookmarkCheck className="w-4 h-4" />
                  <span>Save Safer Corridor to Dashboard</span>
                </button>
                {routeSavedNotice && (
                  <p className="text-[11px] font-mono-tech text-[#FFFFB3] text-center">
                    {routeSavedNotice}
                  </p>
                )}
              </div>

              {/* Fastest Route Comparison Card */}
              <div className="glass-regal rounded-3xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-rose-300">
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    FASTEST ROUTE (UNFILTERED)
                  </span>
                  <span className="font-mono-tech text-xs font-bold text-rose-300">
                    SCORE {comparison.fastest.safetyScore}/100
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center font-mono-tech text-[11px]">
                  <div className="p-2.5 rounded-xl bg-[#0B0406]/80 border border-[#774E24]/35">
                    <p className="text-[#FFFFB3]/55 text-[10px]">ETA</p>
                    <p className="text-[#FFFFB3] font-bold mt-0.5">
                      {comparison.fastest.durationMin}m
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#0B0406]/80 border border-[#774E24]/35">
                    <p className="text-[#FFFFB3]/55 text-[10px]">LIGHTING</p>
                    <p className="text-rose-300 font-bold mt-0.5">
                      {comparison.fastest.lightingScore}%
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#0B0406]/80 border border-[#774E24]/35">
                    <p className="text-[#FFFFB3]/55 text-[10px]">INCIDENTS</p>
                    <p className="text-rose-400 font-bold mt-0.5">
                      {comparison.fastest.nearbyIncidents} Near
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#DCAB6B]">
                    Turn-by-Turn Risk Alerts
                  </p>
                  <ul className="space-y-1.5">
                    {comparison.fastest.riskAlerts.map((alert, idx) => (
                      <li
                        key={idx}
                        className="text-xs text-[#FFFFB3]/75 flex items-start gap-2 bg-[#6E0D25]/20 px-3 py-2 rounded-lg border border-[#6E0D25]/45"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                        <span>{alert}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Nearby Safe Havens Mini List */}
              <div className="glass-regal rounded-2xl p-4 space-y-2.5">
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#DCAB6B]">
                  Verified Safe-Haven Checkpoints ({checkpoints.length})
                </p>
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {checkpoints.map((chk) => {
                    const Icon =
                      chk.type === "metro"
                        ? Train
                        : chk.type === "hospital"
                        ? Cross
                        : chk.type === "police"
                        ? Shield
                        : Sparkles;
                    return (
                      <div
                        key={chk.id}
                        className="flex items-center justify-between text-xs p-2 rounded-xl bg-[#0B0406]/70 border border-[#774E24]/30"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Icon className="w-3.5 h-3.5 text-[#DCAB6B] shrink-0" />
                          <span className="truncate text-[#FFFFB3]/90">{chk.name}</span>
                        </div>
                        <span className="font-mono-tech text-[10px] text-[#FFFFB3]/55 shrink-0 ml-2">
                          24x7
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Incident Reporting Slide-Over Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex justify-end"
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={SPRING_TACTILE}
              className="w-full max-w-md bg-[#110508] border-l border-[#DCAB6B]/35 h-full overflow-y-auto p-6 space-y-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#DCAB6B]">
                    Community Intelligence
                  </span>
                  <h2 className="font-display text-xl font-bold text-[#FFFFB3]">
                    Report Physical Safety Hazard
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-2 rounded-xl border border-[#774E24]/50 text-[#FFFFB3]/80 hover:text-[#FFFFB3]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitIncident} className="space-y-4">
                <div className="rounded-xl bg-[#0B0406] border border-[#774E24]/45 p-3 flex items-center justify-between text-xs font-mono-tech">
                  <span className="inline-flex items-center gap-1.5 text-[#DCAB6B]">
                    <MapPin className="w-3.5 h-3.5" />
                    Selected Map Pin
                  </span>
                  <span className="text-[#FFFFB3]">
                    X:{formCoords.x} Y:{formCoords.y}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-mono-tech text-[#DCAB6B] mb-1.5">
                    CORRIDOR / LANDMARK
                  </label>
                  <select
                    value={formArea}
                    onChange={(e) => {
                      const areaName = e.target.value;
                      setFormArea(areaName);
                      const found = MAP_AREAS.find((a) => a.name === areaName);
                      if (found) setFormCoords({ x: found.x, y: found.y });
                    }}
                    className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3 py-2.5 text-sm text-[#FFFFB3] focus:outline-none focus:border-[#DCAB6B]"
                  >
                    {MAP_AREAS.map((area) => (
                      <option key={area.name} value={area.name}>
                        {area.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono-tech text-[#DCAB6B] mb-1.5">
                    HAZARD TITLE
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Streetlights out near Metro Exit 2"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3 py-2.5 text-sm text-[#FFFFB3] placeholder:text-[#FFFFB3]/35 focus:outline-none focus:border-[#DCAB6B]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-mono-tech text-[#DCAB6B] mb-1.5">
                      CATEGORY
                    </label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as IncidentCategory)}
                      className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3 py-2.5 text-xs text-[#FFFFB3]"
                    >
                      <option>Poor Lighting</option>
                      <option>Harassment Report</option>
                      <option>Isolated Stretch</option>
                      <option>Suspicious Loitering</option>
                      <option>Unsafe Transit Exit</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-mono-tech text-[#DCAB6B] mb-1.5">
                      SEVERITY ({formSeverity}/10)
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={formSeverity}
                      onChange={(e) => setFormSeverity(Number(e.target.value))}
                      className="w-full accent-[#DCAB6B] mt-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-mono-tech text-[#DCAB6B] mb-1.5">
                      LIGHTING
                    </label>
                    <select
                      value={formLighting}
                      onChange={(e) =>
                        setFormLighting(e.target.value as "Well-Lit" | "Dim" | "Dark")
                      }
                      className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3 py-2.5 text-xs text-[#FFFFB3]"
                    >
                      <option>Dark</option>
                      <option>Dim</option>
                      <option>Well-Lit</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-mono-tech text-[#DCAB6B] mb-1.5">
                      CROWD DENSITY
                    </label>
                    <select
                      value={formCrowd}
                      onChange={(e) =>
                        setFormCrowd(e.target.value as "High" | "Moderate" | "Low")
                      }
                      className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3 py-2.5 text-xs text-[#FFFFB3]"
                    >
                      <option>Low</option>
                      <option>Moderate</option>
                      <option>High</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono-tech text-[#DCAB6B] mb-1.5">
                    CONTEXTUAL DESCRIPTION
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describe visibility, time window, or unsafe behavior observed..."
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3 py-2.5 text-sm text-[#FFFFB3] placeholder:text-[#FFFFB3]/35 focus:outline-none focus:border-[#DCAB6B]"
                  />
                </div>

                {submitSuccess && (
                  <div className="p-3 rounded-xl bg-[#DCAB6B]/15 border border-[#DCAB6B]/50 text-xs text-[#FFFFB3]">
                    {submitSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full btn-gold py-3 rounded-xl text-sm font-bold disabled:opacity-60"
                >
                  {submitting ? "Updating Safety Mesh..." : "Submit Report & Recalculate Routes"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
