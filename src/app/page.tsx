"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Shield,
  MapPin,
  Radar,
  Lock,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  FileCheck2,
  Route,
  BellRing,
  ScanSearch,
  Cpu,
} from "lucide-react";
import { HeroShield3D } from "@/components/HeroShield3D";
import {
  FloatingMotion,
  MagneticButton,
  SPRING_TACTILE,
  TiltGlassCard,
} from "@/components/ui/MotionPrimitives";
import type { DigitalAnalysisResult } from "@/lib/types";

const FRAGMENTED_APPS = [
  {
    name: "Location Tracker",
    flaw: "Only broadcasts GPS after you're already in danger",
    icon: MapPin,
  },
  {
    name: "Cyber Complaint Portal",
    flaw: "Manual screenshots with no tamper-proof hash or route link",
    icon: FileCheck2,
  },
  {
    name: "Generic Maps",
    flaw: "Optimizes for shortest distance, ignoring unlit alleys",
    icon: Route,
  },
  {
    name: "Panic SOS Button",
    flaw: "Reactive trigger once an emergency has already escalated",
    icon: BellRing,
  },
];

export default function HomePage() {
  const [quickText, setQuickText] = useState(
    "I saw you leave Kakadeo Coaching Lane at 8:45 pm. Better reply or I'll wait outside Rawatpur Crossing."
  );
  const [quickLoading, setQuickLoading] = useState(false);
  const [quickResult, setQuickResult] = useState<DigitalAnalysisResult | null>(null);

  const handleQuickAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickText.trim()) return;
    setQuickLoading(true);
    try {
      const res = await fetch("/api/analyze-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: quickText,
          sourcePlatform: "Quick AI Preview",
        }),
      });
      const json = await res.json();
      if (res.ok && json.analysis) {
        setQuickResult(json.analysis);
      }
    } finally {
      setQuickLoading(false);
    }
  };

  return (
    <div className="relative overflow-hidden">
      {/* 1. CINEMATIC HERO (Kinetic Motion + Reference Visual Layout) */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-20 lg:pt-14 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6 z-10">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRING_TACTILE}
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full glass-regal text-[11px] font-mono-tech tracking-[0.16em] text-[#FFFFC8] uppercase"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FFFFC8] opacity-80" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#F0C276]" />
              </span>
              <span>BECAUSE SAFETY SHOULD HAVE NO BOUNDARIES</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SPRING_TACTILE, delay: 0.08 }}
              className="font-display text-5xl sm:text-6xl lg:text-[4.4rem] font-extrabold leading-[0.98] tracking-tight"
            >
              <motion.span
                initial={{ opacity: 0, x: -18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ ...SPRING_TACTILE, delay: 0.1 }}
                className="block text-[#FFFFC8]"
              >
                Safety That
              </motion.span>
              <motion.span
                initial={{ opacity: 0, x: -18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ ...SPRING_TACTILE, delay: 0.18 }}
                className="block text-[#F7DC9C]"
              >
                Sees It
              </motion.span>
              <motion.span
                initial={{ opacity: 0, x: -18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ ...SPRING_TACTILE, delay: 0.26 }}
                className="block bg-gradient-to-r from-[#F0C276] via-[#FFFFC8] to-[#F0C276] bg-clip-text text-transparent"
              >
                Coming.
              </motion.span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SPRING_TACTILE, delay: 0.3 }}
              className="text-base sm:text-lg text-[#FFFFC8]/85 max-w-xl leading-relaxed"
            >
              <strong className="text-[#F0C276] font-bold">NirbhayaNet</strong> is an
              AI-powered women&apos;s safety ecosystem that bridges the gap between physical and
              digital security, so you can recognise risks and reach the right support earlier.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SPRING_TACTILE, delay: 0.36 }}
              className="flex flex-wrap items-center gap-4 pt-1"
            >
              <Link href="/physical-safety">
                <MagneticButton className="btn-gold px-6 py-3.5 rounded-full text-sm font-bold inline-flex items-center gap-2.5">
                  <MapPin className="w-4 h-4" />
                  <span>Launch Safety Map</span>
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
              </Link>
              <Link href="/digital-shield">
                <MagneticButton className="btn-crimson-glass px-6 py-3.5 rounded-full text-sm font-semibold inline-flex items-center gap-2.5 transition-all">
                  <Shield className="w-4 h-4 text-[#F0C276]" />
                  <span>Analyze a Message</span>
                </MagneticButton>
              </Link>
            </motion.div>

            {/* Quick telemetry strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45 }}
              className="grid grid-cols-3 gap-4 pt-5 border-t border-[#F0C276]/25 max-w-lg"
            >
              <div>
                <p className="font-mono-tech text-xl font-bold text-[#F0C276]">3 Pillars</p>
                <p className="text-xs text-[#FFFFC8]/75">Physical • Digital • AI</p>
              </div>
              <div>
                <p className="font-mono-tech text-xl font-bold text-[#FFFFC8]">SHA-256</p>
                <p className="text-xs text-[#FFFFC8]/75">Tamper-Proof Vault</p>
              </div>
              <div>
                <p className="font-mono-tech text-xl font-bold text-[#F0C276]">Live Maps</p>
                <p className="text-xs text-[#FFFFC8]/75">Kanpur • Lucknow • Mumbai</p>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="lg:col-span-6"
          >
            <HeroShield3D />
          </motion.div>
        </div>
      </section>

      {/* LIVE AI QUICK-SCAN STRIP ON HOME */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={SPRING_TACTILE}
          className="glass-mahogany rounded-3xl p-6 sm:p-8 space-y-5 relative overflow-hidden"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#8F1434] border border-[#F0C276]/55 flex items-center justify-center">
                <Cpu className="w-5 h-5 text-[#FFFFC8]" />
              </div>
              <div>
                <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#F0C276]">
                  Live AI Engine • Gemini 2.5 Flash + Explainable NLP
                </span>
                <h2 className="font-display text-xl font-bold text-[#FFFFC8]">
                  Instant AI Threat &amp; Location Cue Check
                </h2>
              </div>
            </div>
            <Link
              href="/digital-shield"
              className="text-xs font-mono-tech text-[#F0C276] hover:text-[#FFFFC8] inline-flex items-center gap-1.5"
            >
              <span>FULL DIGITALSHIELD CONSOLE</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <form onSubmit={handleQuickAnalyze} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={quickText}
              onChange={(e) => setQuickText(e.target.value)}
              placeholder="Paste any English or Hinglish DM/SMS to test NirbhayaNet AI..."
              className="flex-1 rounded-2xl bg-[#120509]/90 border border-[#F0C276]/40 px-4 py-3 text-sm text-[#FFFFC8] placeholder:text-[#FFFFC8]/40 focus:outline-none focus:border-[#FFFFC8]"
            />
            <button
              type="submit"
              disabled={quickLoading}
              className="btn-gold px-6 py-3 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0"
            >
              <ScanSearch className="w-4 h-4" />
              <span>{quickLoading ? "Scanning..." : "Scan with AI"}</span>
            </button>
          </form>

          {quickResult && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-2xl bg-[#120509]/85 border border-[#F0C276]/35 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#8F1434] text-[#FFFFC8] font-mono-tech text-xs font-bold">
                    RISK: {quickResult.severityScore}/100 ({quickResult.riskLevel.toUpperCase()})
                  </span>
                  <span className="font-mono-tech text-xs text-[#F0C276]">
                    Tone: {quickResult.detectedTone}
                  </span>
                  <span className="font-mono-tech text-[10px] text-[#FFFFC8]/70 uppercase">
                    ({quickResult.analyzedBy === "gemini" ? "Gemini AI" : "Explainable NLP"})
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#FFFFC8]/90">{quickResult.intentSummary}</p>
              </div>
              <Link
                href="/digital-shield"
                className="btn-crimson-glass px-4 py-2 rounded-xl text-xs font-semibold shrink-0 inline-flex items-center gap-1.5 self-start md:self-center"
              >
                <span>Open Full Breakdown</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#F0C276]" />
              </Link>
            </motion.div>
          )}
        </motion.div>
      </section>

      {/* 2. PROBLEM STORY SECTION: Fragmented Apps -> Unified Mesh */}
      <section className="relative py-20 border-y border-[#F0C276]/25 bg-[#18070D]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="max-w-3xl space-y-3">
            <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F0C276]">
              The Fragmentation Gap
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#FFFFC8]">
              Where does she go?
            </h2>
            <p className="text-[#FFFFC8]/80 text-base leading-relaxed">
              Imagine a woman receiving threatening messages online while someone is also making
              her feel unsafe during her daily commute. Separate tools never talk to each other—so
              no single app sees the danger converging.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-11 gap-6 items-center">
            {/* Left: Fragmented Silos with gentle staggered motion */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {FRAGMENTED_APPS.map((app, i) => {
                const Icon = app.icon;
                return (
                  <motion.div
                    key={app.name}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ ...SPRING_TACTILE, delay: i * 0.08 }}
                  >
                    <FloatingMotion amplitude={4} duration={4 + i * 0.4} delay={i * 0.3}>
                      <TiltGlassCard className="p-5 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <Icon className="w-5 h-5 text-[#F0C276]" />
                          <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#8F1434]/75 text-[#FFFFC8] border border-[#F0C276]/40">
                            SILOED
                          </span>
                        </div>
                        <h3 className="font-display font-semibold text-sm text-[#FFFFC8]">
                          {app.name}
                        </h3>
                        <p className="text-xs text-[#FFFFC8]/75 leading-relaxed">{app.flaw}</p>
                      </TiltGlassCard>
                    </FloatingMotion>
                  </motion.div>
                );
              })}
            </div>

            {/* Center: Animated Convergence SVG Lines */}
            <div className="lg:col-span-2 flex flex-col items-center justify-center py-4">
              <svg viewBox="0 0 180 180" className="w-36 h-36 hidden lg:block overflow-visible">
                {[30, 70, 110, 150].map((y, idx) => (
                  <motion.path
                    key={idx}
                    d={`M 0 ${y} C 70 ${y}, 95 90, 170 90`}
                    fill="none"
                    stroke="url(#goldMeshGradBright)"
                    strokeWidth="2.4"
                    strokeDasharray="6 6"
                    animate={{ strokeDashoffset: [60, 0] }}
                    transition={{
                      duration: 1.9,
                      repeat: Infinity,
                      ease: "linear",
                      delay: idx * 0.2,
                    }}
                  />
                ))}
                <defs>
                  <linearGradient id="goldMeshGradBright" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#9D173A" />
                    <stop offset="50%" stopColor="#F0C276" />
                    <stop offset="100%" stopColor="#FFFFC8" />
                  </linearGradient>
                </defs>
              </svg>
              <motion.div
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ duration: 2.2, repeat: Infinity }}
                className="px-3.5 py-1.5 rounded-full bg-[#8F1434]/85 border border-[#F0C276]/60 font-mono-tech text-[10px] tracking-widest text-[#FFFFC8] shadow-[0_0_20px_rgba(240,194,118,0.3)]"
              >
                CORRELATE
              </motion.div>
            </div>

            {/* Right: Unified NirbhayaNet Mesh */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={SPRING_TACTILE}
              className="lg:col-span-4"
            >
              <TiltGlassCard variant="mahogany" className="p-6 sm:p-7 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-mono-tech text-xs text-[#F0C276]">
                    <Sparkles className="w-4 h-4" />
                    UNIFIED NIRBHAYANET MESH
                  </span>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FFFFC8] animate-pulse shadow-[0_0_12px_#FFFFC8]" />
                </div>

                <h3 className="font-display text-2xl font-bold text-[#FFFFC8]">
                  Cross-Space Foresight Before Departure
                </h3>

                <div className="space-y-3 text-xs sm:text-sm text-[#FFFFC8]/90">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-[#F0C276] shrink-0 mt-0.5" />
                    <span>
                      <strong>DigitalShield</strong> extracts <em>&ldquo;Kakadeo / Rawatpur&rdquo;</em>{" "}
                      from a coercive DM.
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#F0C276] shrink-0 mt-0.5" />
                    <span>
                      <strong>Physical Safety</strong> flags dark-zone clusters on the live
                      Kanpur / Lucknow / Mumbai map.
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#FFFFC8] shrink-0 mt-0.5" />
                    <span>
                      <strong>Intelligence Engine</strong> reroutes you via 24x7 guarded hubs,
                      locks SHA-256 evidence, and pre-alerts your trusted circle.
                    </span>
                  </div>
                </div>

                <Link
                  href="/intelligence"
                  className="inline-flex items-center gap-2 text-xs font-mono-tech text-[#F0C276] hover:text-[#FFFFC8] transition-colors pt-1"
                >
                  <span>SIMULATE CROSS-SPACE CORRELATION</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </TiltGlassCard>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. THREE-PILLAR INTERACTIVE BENTO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F0C276]">
              Three Interconnected Pillars
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#FFFFC8]">
              Preventive. Intelligence-driven. Connected.
            </h2>
          </div>
          <p className="text-sm text-[#FFFFC8]/75 max-w-md">
            Live real-time street maps, explainable AI message analysis, and cross-domain
            intelligence—working together seamlessly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Pillar 1 */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={SPRING_TACTILE}
          >
            <TiltGlassCard className="p-6 h-full flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-[#8F1434]/75 border border-[#F0C276]/55 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-[#F0C276]" />
                  </div>
                  <span className="font-mono-tech text-[11px] px-2.5 py-1 rounded-full border border-[#F0C276]/45 text-[#F0C276]">
                    PILLAR 01
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#FFFFC8]">
                  Live City Safety Map
                </h3>
                <p className="text-sm text-[#FFFFC8]/80 leading-relaxed">
                  Interactive live street maps for <strong>Kanpur</strong>,{" "}
                  <strong>Lucknow</strong>, and <strong>Mumbai</strong> comparing Fastest vs.
                  Safer routes with 24x7 safe-haven details.
                </p>

                <div className="rounded-xl bg-[#110509]/90 border border-[#F0C276]/30 p-3">
                  <svg viewBox="0 0 260 90" className="w-full h-20">
                    <path
                      d="M 16 70 Q 90 80 140 50 T 244 22"
                      fill="none"
                      stroke="#FF4D6D"
                      strokeWidth="2.5"
                      strokeDasharray="5 5"
                    />
                    <motion.path
                      d="M 16 70 Q 70 20 135 28 T 244 22"
                      fill="none"
                      stroke="#F0C276"
                      strokeWidth="3.2"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                    />
                    <circle cx="16" cy="70" r="4.5" fill="#FFFFC8" />
                    <circle cx="135" cy="28" r="4.5" fill="#F0C276" />
                    <circle cx="244" cy="22" r="4.5" fill="#FFFFC8" />
                    <motion.circle
                      cx="132"
                      cy="54"
                      r="5"
                      fill="#FF4D6D"
                      animate={{ r: [4.5, 7, 4.5], opacity: [0.9, 0.5, 0.9] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  </svg>
                  <div className="flex justify-between font-mono-tech text-[10px] text-[#FFFFC8]/80 mt-1">
                    <span>KANPUR • LUCKNOW • MUMBAI</span>
                    <span className="text-[#F0C276]">SAFER: 93/100</span>
                  </div>
                </div>
              </div>

              <Link
                href="/physical-safety"
                className="inline-flex items-center justify-between px-4 py-3 rounded-xl bg-[#260B14] border border-[#F0C276]/45 hover:border-[#FFFFC8] text-sm font-semibold text-[#FFFFC8] transition-colors"
              >
                <span>Open Live City Map</span>
                <ArrowRight className="w-4 h-4 text-[#F0C276]" />
              </Link>
            </TiltGlassCard>
          </motion.div>

          {/* Pillar 2 */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ ...SPRING_TACTILE, delay: 0.08 }}
          >
            <TiltGlassCard className="p-6 h-full flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-[#8F1434]/75 border border-[#F0C276]/55 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-[#F0C276]" />
                  </div>
                  <span className="font-mono-tech text-[11px] px-2.5 py-1 rounded-full border border-[#F0C276]/45 text-[#F0C276]">
                    PILLAR 02
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#FFFFC8]">
                  DigitalShield AI Forensics
                </h3>
                <p className="text-sm text-[#FFFFC8]/80 leading-relaxed">
                  Multi-dimensional AI (English + Hinglish) analyzing tone, stalking, coercion,
                  doxxing, and impersonation with SHA-256 Vault locking.
                </p>

                <div className="rounded-xl bg-[#110509]/90 border border-[#F0C276]/30 p-3.5 space-y-2">
                  <div className="flex items-center justify-between font-mono-tech text-[10px]">
                    <span className="text-[#F0C276]">THREAT SCORE</span>
                    <span className="text-rose-300 font-bold">92 / 100 CRITICAL</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#2A0E17] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: "92%" }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.1 }}
                      className="h-full bg-gradient-to-r from-[#F0C276] to-[#FF4D6D]"
                    />
                  </div>
                  <p className="text-[11px] text-[#FFFFC8]/85 leading-snug">
                    Flagged:{" "}
                    <span className="px-1.5 py-0.5 rounded bg-[#8F1434] text-[#FFFFC8] border border-rose-400/55">
                      saw you leave Kakadeo
                    </span>{" "}
                    +{" "}
                    <span className="px-1.5 py-0.5 rounded bg-[#8F1434] text-[#FFFFC8] border border-rose-400/55">
                      Rawatpur Crossing
                    </span>
                  </p>
                </div>
              </div>

              <Link
                href="/digital-shield"
                className="inline-flex items-center justify-between px-4 py-3 rounded-xl bg-[#260B14] border border-[#F0C276]/45 hover:border-[#FFFFC8] text-sm font-semibold text-[#FFFFC8] transition-colors"
              >
                <span>Analyze a Message</span>
                <ArrowRight className="w-4 h-4 text-[#F0C276]" />
              </Link>
            </TiltGlassCard>
          </motion.div>

          {/* Pillar 3 */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ ...SPRING_TACTILE, delay: 0.16 }}
          >
            <TiltGlassCard variant="mahogany" className="p-6 h-full flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-[#8F1434]/85 border border-[#FFFFC8]/50 flex items-center justify-center">
                    <Radar className="w-5 h-5 text-[#FFFFC8]" />
                  </div>
                  <span className="font-mono-tech text-[11px] px-2.5 py-1 rounded-full border border-[#F0C276]/60 text-[#FFFFC8]">
                    PILLAR 03
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#FFFFC8]">
                  Unified Intelligence Engine
                </h3>
                <p className="text-sm text-[#FFFFC8]/85 leading-relaxed">
                  Correlates digital threat landmarks with live Kanpur, Lucknow, and Mumbai
                  incident clusters to compute a Unified Risk Index.
                </p>

                <div className="rounded-xl bg-[#110509]/90 border border-[#F0C276]/35 p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono-tech">
                    <span className="text-[#F0C276]">DIGITAL + PHYSICAL LINK</span>
                    <span className="text-[#FFFFC8] animate-pulse">ACTIVE</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="px-2 py-1 rounded bg-[#8F1434]/80 text-[10px] font-mono-tech text-[#FFFFC8]">
                      DM Cue
                    </span>
                    <span className="flex-1 h-px bg-gradient-to-r from-[#8F1434] via-[#F0C276] to-[#FFFFC8] mx-2" />
                    <span className="px-2.5 py-1 rounded-full bg-[#F0C276] text-[#120509] font-bold text-[10px] font-mono-tech">
                      94 RISK
                    </span>
                    <span className="flex-1 h-px bg-gradient-to-r from-[#FFFFC8] via-[#F0C276] to-[#8F1434] mx-2" />
                    <span className="px-2 py-1 rounded bg-[#7D4124]/80 text-[10px] font-mono-tech text-[#FFFFC8]">
                      Crossing
                    </span>
                  </div>
                </div>
              </div>

              <Link
                href="/intelligence"
                className="inline-flex items-center justify-between px-4 py-3 rounded-xl btn-gold text-sm font-bold"
              >
                <span>Open Intelligence Engine</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </TiltGlassCard>
          </motion.div>
        </div>
      </section>

      {/* 4. CTA FOOTER BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
        <TiltGlassCard
          variant="mahogany"
          className="rounded-3xl p-8 sm:p-12 relative overflow-hidden flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8"
        >
          <div className="pointer-events-none absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#9D173A]/45 blur-3xl" />
          <div className="space-y-3 max-w-2xl relative z-10">
            <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F0C276]">
              NirbhayaNet Promise
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#FFFFC8]">
              Because safety should have no boundaries.
            </h2>
            <p className="text-sm sm:text-base text-[#FFFFC8]/80">
              Sign in with our 1-click Demo Member account to test personal safety posture
              tracking, trusted emergency circle alerts, and evidence vault exports.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 relative z-10">
            <Link
              href="/auth"
              className="btn-gold px-6 py-3.5 rounded-full text-sm font-bold inline-flex items-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>1-Click Demo Login</span>
            </Link>
            <Link
              href="/dashboard"
              className="btn-crimson-glass px-6 py-3.5 rounded-full text-sm font-semibold inline-flex items-center gap-2"
            >
              <span>View Dashboard</span>
              <ArrowRight className="w-4 h-4 text-[#F0C276]" />
            </Link>
          </div>
        </TiltGlassCard>
      </section>
    </div>
  );
}
