"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Radar,
  Sparkles,
  MapPin,
  Shield,
  ArrowRight,
  Clock,
  Route,
  BellRing,
  FileKey2,
  Info,
  Zap,
} from "lucide-react";
import { CORRELATION_SCENARIOS } from "@/lib/correlation";
import type { CorrelationResult } from "@/lib/types";
import { AnimatedGauge, SPRING_TACTILE } from "@/components/ui/MotionPrimitives";

export default function IntelligencePage() {
  const [selectedScenario, setSelectedScenario] = useState(CORRELATION_SCENARIOS[0].id);
  const [correlation, setCorrelation] = useState<CorrelationResult | null>(null);
  const [customMessage, setCustomMessage] = useState("");
  const [customPlatform, setCustomPlatform] = useState("Instagram DM");
  const [computing, setComputing] = useState(false);

  const loadScenario = useCallback(async (scenarioId: string) => {
    setComputing(true);
    try {
      const res = await fetch(
        `/api/intelligence/correlate?scenarioId=${encodeURIComponent(scenarioId)}`
      );
      const data = await res.json();
      if (res.ok) setCorrelation(data.correlation);
    } finally {
      setComputing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`/api/intelligence/correlate?scenarioId=${encodeURIComponent(selectedScenario)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.correlation) {
          setCorrelation(data.correlation);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedScenario]);

  const handleRunCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customMessage.trim()) return;
    setComputing(true);
    try {
      const res = await fetch("/api/intelligence/correlate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customMessage,
          platform: customPlatform,
        }),
      });
      const data = await res.json();
      if (res.ok) setCorrelation(data.correlation);
    } finally {
      setComputing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Simulated Banner */}
      <div className="rounded-2xl border border-[#DCAB6B]/35 bg-[#6E0D25]/25 px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm text-[#FFFFB3]/90">
        <Info className="w-4 h-4 text-[#DCAB6B] shrink-0" />
        <span>
          <strong className="text-[#DCAB6B]">Cross-Domain Demonstration Engine</strong> — Correlates
          DigitalShield signals with live physical safety reports stored in SQLite (including any
          incidents you just added on Physical Safety).
        </span>
      </div>

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#DCAB6B]">
            Pillar 03 • Unified Safety Intelligence Engine
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#FFFFB3]">
            Physical + Digital Threat Correlation
          </h1>
          <p className="text-sm text-[#FFFFB3]/70 max-w-2xl">
            Trigger a combined online + offline scenario—or feed a custom threat message—to watch
            NirbhayaNet compute a Unified Risk Index and surface preventive actions.
          </p>
        </div>
        <Link
          href="/physical-safety"
          className="btn-crimson-glass px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 self-start"
        >
          <span>Inspect Routes on Safety Map</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#DCAB6B]" />
        </Link>
      </div>

      {/* Scenario Selector + Custom Trigger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {CORRELATION_SCENARIOS.map((sc) => {
            const active =
              correlation?.scenarioId === sc.id ||
              (correlation?.scenarioId !== "custom-correlation" && selectedScenario === sc.id);
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setSelectedScenario(sc.id);
                  loadScenario(sc.id);
                }}
                className={`text-left p-4 rounded-2xl border transition-all flex flex-col justify-between gap-2 ${
                  active
                    ? "glass-mahogany border-[#FFFFB3]/65 shadow-[0_0_25px_rgba(110,13,37,0.45)]"
                    : "glass-regal hover:border-[#DCAB6B]/60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#6E0D25]/70 text-[#FFFFB3]">
                    {sc.digitalPlatform}
                  </span>
                  <Radar className="w-4 h-4 text-[#DCAB6B]" />
                </div>
                <p className="font-display font-bold text-sm text-[#FFFFB3] leading-snug">
                  {sc.title}
                </p>
                <p className="text-[11px] text-[#FFFFB3]/65 leading-relaxed">{sc.subtitle}</p>
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleRunCustom}
          className="lg:col-span-5 glass-regal rounded-2xl p-4 space-y-3 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#DCAB6B]">
              Or Correlate Custom Threat Text
            </span>
            <select
              value={customPlatform}
              onChange={(e) => setCustomPlatform(e.target.value)}
              className="rounded-lg bg-[#0B0406] border border-[#774E24]/60 px-2.5 py-1 text-[11px] text-[#FFFFB3]"
            >
              <option>Instagram DM</option>
              <option>WhatsApp</option>
              <option>Telegram</option>
            </select>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              placeholder="e.g., Waiting near Sector 18 underpass at 9 pm..."
              className="flex-1 rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3 py-2 text-xs text-[#FFFFB3] placeholder:text-[#FFFFB3]/35 focus:outline-none focus:border-[#DCAB6B]"
            />
            <button
              type="submit"
              disabled={computing}
              className="btn-gold px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Correlate</span>
            </button>
          </div>
        </form>
      </div>

      {correlation && (
        <>
          {/* Neural Correlation Graph + Unified Risk Index */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8 glass-regal rounded-3xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-tech text-xs uppercase tracking-wider text-[#DCAB6B]">
                  Cross-Domain Neural Correlation Canvas
                </span>
                <span className="font-mono-tech text-[11px] text-[#FFFFB3]/70">
                  {correlation.scenarioTitle}
                </span>
              </div>

              <div className="rounded-2xl bg-[#090305] border border-[#774E24]/45 overflow-hidden">
                <svg viewBox="0 0 900 410" className="w-full h-auto block">
                  <defs>
                    <linearGradient id="corrEdgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#E11D48" />
                      <stop offset="50%" stopColor="#DCAB6B" />
                      <stop offset="100%" stopColor="#FFFFB3" />
                    </linearGradient>
                  </defs>

                  {/* Subtle radial grid */}
                  <circle
                    cx="450"
                    cy="200"
                    r="165"
                    fill="none"
                    stroke="#774E24"
                    strokeOpacity="0.22"
                    strokeDasharray="4 6"
                  />
                  <circle
                    cx="450"
                    cy="200"
                    r="95"
                    fill="none"
                    stroke="#DCAB6B"
                    strokeOpacity="0.22"
                  />

                  {/* Animated Correlation Edges */}
                  {correlation.edges.map((edge, idx) => {
                    const fromNode = correlation.nodes.find((n) => n.id === edge.from);
                    const toNode = correlation.nodes.find((n) => n.id === edge.to);
                    if (!fromNode || !toNode) return null;
                    const midX = (fromNode.x + toNode.x) / 2;
                    const midY = (fromNode.y + toNode.y) / 2 - 18;
                    const d = `M ${fromNode.x} ${fromNode.y} Q ${midX} ${midY} ${toNode.x} ${toNode.y}`;
                    return (
                      <g key={`${edge.from}-${edge.to}`}>
                        <path
                          d={d}
                          fill="none"
                          stroke="#774E24"
                          strokeOpacity="0.35"
                          strokeWidth="2"
                        />
                        <motion.path
                          key={`${correlation.scenarioId}-${idx}`}
                          d={d}
                          fill="none"
                          stroke="url(#corrEdgeGrad)"
                          strokeWidth="2.5"
                          strokeDasharray="8 8"
                          initial={{ strokeDashoffset: 80 }}
                          animate={{ strokeDashoffset: 0 }}
                          transition={{
                            duration: 1.8,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                        />
                        <text
                          x={midX}
                          y={midY + 6}
                          textAnchor="middle"
                          fill="#DCAB6B"
                          fontSize="10"
                          fontFamily="monospace"
                        >
                          {edge.label}
                        </text>
                      </g>
                    );
                  })}

                  {/* Graph Nodes */}
                  {correlation.nodes.map((node) => {
                    const isCenter = node.domain === "engine";
                    const fill =
                      node.domain === "digital"
                        ? "#6E0D25"
                        : node.domain === "physical"
                        ? "#6A381F"
                        : node.domain === "action"
                        ? "#1B1108"
                        : "#DCAB6B";
                    const stroke =
                      node.domain === "engine"
                        ? "#FFFFB3"
                        : node.domain === "action"
                        ? "#FFFFB3"
                        : "#DCAB6B";
                    return (
                      <g key={node.id}>
                        <rect
                          x={node.x - (isCenter ? 112 : 98)}
                          y={node.y - 30}
                          width={isCenter ? 224 : 196}
                          height={60}
                          rx="14"
                          fill={fill}
                          fillOpacity={isCenter ? 0.95 : 0.88}
                          stroke={stroke}
                          strokeWidth={isCenter ? 2 : 1.3}
                        />
                        <text
                          x={node.x}
                          y={node.y - 4}
                          textAnchor="middle"
                          fill={isCenter ? "#0B0406" : "#FFFFB3"}
                          fontSize="12"
                          fontWeight="bold"
                          fontFamily="sans-serif"
                        >
                          {node.label}
                        </text>
                        <text
                          x={node.x}
                          y={node.y + 14}
                          textAnchor="middle"
                          fill={isCenter ? "#0B0406" : "#DCAB6B"}
                          fontSize="10"
                          fontFamily="monospace"
                        >
                          {node.sublabel.slice(0, 34)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Unified Risk Index Summary */}
            <div className="lg:col-span-4 glass-mahogany rounded-3xl p-6 flex flex-col justify-between gap-5">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-xs uppercase tracking-wider text-[#DCAB6B]">
                  Unified Risk Index
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#6E0D25] border border-rose-400/50 font-mono-tech text-[11px] text-[#FFFFB3]">
                  {correlation.riskTier.toUpperCase()}
                </span>
              </div>

              <div className="flex justify-center">
                <AnimatedGauge
                  value={correlation.unifiedRiskIndex}
                  label={correlation.riskTier}
                  sublabel="Cross-Space Score"
                  tone={correlation.unifiedRiskIndex >= 65 ? "crimson" : "gold"}
                  size={162}
                />
              </div>

              <p className="text-xs sm:text-sm text-[#FFFFB3]/85 leading-relaxed">
                {correlation.crossDomainInsight}
              </p>

              <div className="pt-2 border-t border-[#774E24]/40 space-y-2">
                <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#DCAB6B]">
                  Matched Physical Signals ({correlation.matchedPhysicalSignals.length})
                </span>
                {correlation.matchedPhysicalSignals.map((sig) => (
                  <div
                    key={sig.id}
                    className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[#0B0406]/80 border border-[#774E24]/35"
                  >
                    <span className="inline-flex items-center gap-1.5 text-[#FFFFB3] truncate">
                      <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span className="truncate">{sig.area}</span>
                    </span>
                    <span className="font-mono-tech text-[10px] text-[#DCAB6B] shrink-0 ml-2">
                      SEV {sig.severity}/10
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Contextual Recommendations + Chronological Pattern Timeline */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 glass-regal rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#DCAB6B]" />
                <h2 className="font-display text-lg font-bold text-[#FFFFB3]">
                  Contextual Preventive Recommendations
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {correlation.contextualRecommendations.map((rec, i) => {
                  const Icon =
                    rec.domain === "Route"
                      ? Route
                      : rec.domain === "Circle"
                      ? BellRing
                      : rec.domain === "Evidence"
                      ? FileKey2
                      : Clock;
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ ...SPRING_TACTILE, delay: i * 0.06 }}
                      className="p-4 rounded-2xl bg-[#0B0406]/85 border border-[#774E24]/45 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <Icon className="w-4 h-4 text-[#DCAB6B]" />
                        <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#6E0D25]/60 text-[#FFFFB3]">
                          {rec.urgency}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-sm text-[#FFFFB3]">
                        {rec.title}
                      </h3>
                      <p className="text-xs text-[#FFFFB3]/70 leading-relaxed">
                        {rec.description}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 glass-regal rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#DCAB6B]" />
                <h2 className="font-display text-lg font-bold text-[#FFFFB3]">
                  Cross-Space Pattern Timeline
                </h2>
              </div>

              <div className="space-y-4 relative before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-px before:bg-[#774E24]/50">
                {correlation.patternTimeline.map((ev, idx) => (
                  <div key={idx} className="relative pl-10 space-y-1">
                    <span
                      className={`absolute left-2 top-1.5 w-3.5 h-3.5 rounded-full border-2 border-[#0B0406] ${
                        ev.severity === "critical"
                          ? "bg-rose-500 shadow-[0_0_10px_#E11D48]"
                          : ev.severity === "high"
                          ? "bg-[#DCAB6B]"
                          : "bg-[#FFFFB3]"
                      }`}
                    />
                    <div className="flex items-center gap-2 font-mono-tech text-[10px]">
                      <span className="text-[#DCAB6B]">{ev.time}</span>
                      <span className="px-1.5 py-0.5 rounded bg-[#14060A] border border-[#774E24]/50 text-[#FFFFB3]/80 uppercase">
                        {ev.domain}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-[#FFFFB3]">{ev.title}</p>
                    <p className="text-xs text-[#FFFFB3]/65 leading-relaxed">{ev.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
