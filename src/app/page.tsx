"use client";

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
} from "lucide-react";
import { HeroShield3D } from "@/components/HeroShield3D";
import {
  SPRING_TACTILE,
  TiltGlassCard,
} from "@/components/ui/MotionPrimitives";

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
  return (
    <div className="relative overflow-hidden">
      {/* 1. CINEMATIC HERO */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-20 lg:pt-14 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-7 z-10">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRING_TACTILE}
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full glass-regal text-xs font-mono-tech text-[#FFFFB3]"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FFFFB3] opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#DCAB6B]" />
              </span>
              <span>ECOSYSTEM ACTIVE • PHYSICAL + DIGITAL MESH</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SPRING_TACTILE, delay: 0.08 }}
              className="font-display text-4xl sm:text-5xl lg:text-[3.65rem] font-extrabold leading-[1.05] tracking-tight text-[#FFFFB3]"
            >
              One Platform.{" "}
              <span className="bg-gradient-to-r from-[#DCAB6B] via-[#FFFFB3] to-[#DCAB6B] bg-clip-text text-transparent">
                Every Space.
              </span>{" "}
              Safer Lives.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SPRING_TACTILE, delay: 0.16 }}
              className="text-base sm:text-lg text-[#FFFFB3]/75 max-w-xl leading-relaxed"
            >
              Harassment doesn&apos;t stay confined to one screen or one street.{" "}
              <strong className="text-[#DCAB6B] font-semibold">NirbhayaNet</strong> unifies
              preventive commute intelligence, explainable AI message forensics, and
              cross-domain threat correlation—before an emergency ever begins.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SPRING_TACTILE, delay: 0.24 }}
              className="flex flex-wrap items-center gap-4 pt-1"
            >
              <Link
                href="/physical-safety"
                className="btn-gold px-6 py-3.5 rounded-full text-sm font-bold inline-flex items-center gap-2.5"
              >
                <MapPin className="w-4 h-4" />
                <span>Launch Safety Map</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/digital-shield"
                className="btn-crimson-glass px-6 py-3.5 rounded-full text-sm font-semibold inline-flex items-center gap-2.5 transition-all"
              >
                <Shield className="w-4 h-4 text-[#DCAB6B]" />
                <span>Analyze a Message</span>
              </Link>
            </motion.div>

            {/* Quick telemetry strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
              className="grid grid-cols-3 gap-4 pt-4 border-t border-[#774E24]/35 max-w-lg"
            >
              <div>
                <p className="font-mono-tech text-xl font-bold text-[#DCAB6B]">3 Pillars</p>
                <p className="text-xs text-[#FFFFB3]/60">Physical • Digital • AI</p>
              </div>
              <div>
                <p className="font-mono-tech text-xl font-bold text-[#FFFFB3]">SHA-256</p>
                <p className="text-xs text-[#FFFFB3]/60">Tamper-Proof Vault</p>
              </div>
              <div>
                <p className="font-mono-tech text-xl font-bold text-[#DCAB6B]">Pre-Alert</p>
                <p className="text-xs text-[#FFFFB3]/60">Preventive Routing</p>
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

      {/* 2. PROBLEM STORY SECTION: Fragmented Apps -> Unified Mesh */}
      <section className="relative py-20 border-y border-[#774E24]/30 bg-[#0F0508]/75">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-14">
          <div className="max-w-3xl space-y-4">
            <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#DCAB6B]">
              The Fragmentation Gap
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#FFFFB3]">
              Why reactive SOS buttons arrive too late.
            </h2>
            <p className="text-[#FFFFB3]/70 text-base leading-relaxed">
              Imagine receiving a threatening DM mentioning your metro exit while an unlit
              underpass sits along your shortcut home. Separate tools never talk to each other—so
              no single app sees the danger converging.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-11 gap-6 items-center">
            {/* Left: Fragmented Silos */}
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
                    className="p-5 rounded-2xl border border-[#774E24]/40 bg-[#14060A]/80 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="w-5 h-5 text-[#DCAB6B]/75" />
                      <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#6E0D25]/50 text-[#FFFFB3]/70 border border-[#6E0D25]">
                        SILOED
                      </span>
                    </div>
                    <h3 className="font-display font-semibold text-sm text-[#FFFFB3]">
                      {app.name}
                    </h3>
                    <p className="text-xs text-[#FFFFB3]/60 leading-relaxed">{app.flaw}</p>
                  </motion.div>
                );
              })}
            </div>

            {/* Center: Animated Convergence SVG Lines */}
            <div className="lg:col-span-2 flex flex-col items-center justify-center py-4">
              <svg
                viewBox="0 0 180 180"
                className="w-36 h-36 hidden lg:block overflow-visible"
              >
                {[30, 70, 110, 150].map((y, idx) => (
                  <motion.path
                    key={idx}
                    d={`M 0 ${y} C 70 ${y}, 95 90, 170 90`}
                    fill="none"
                    stroke="url(#goldMeshGrad)"
                    strokeWidth="2"
                    strokeDasharray="6 6"
                    initial={{ strokeDashoffset: 60 }}
                    whileInView={{ strokeDashoffset: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      ease: "linear",
                      delay: idx * 0.2,
                    }}
                  />
                ))}
                <defs>
                  <linearGradient id="goldMeshGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6E0D25" />
                    <stop offset="50%" stopColor="#DCAB6B" />
                    <stop offset="100%" stopColor="#FFFFB3" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="px-3 py-1 rounded-full bg-[#6E0D25]/70 border border-[#DCAB6B]/50 font-mono-tech text-[10px] tracking-widest text-[#FFFFB3]">
                CORRELATE
              </div>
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
                  <span className="inline-flex items-center gap-2 font-mono-tech text-xs text-[#DCAB6B]">
                    <Sparkles className="w-4 h-4" />
                    UNIFIED NIRBHAYANET MESH
                  </span>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FFFFB3] shadow-[0_0_12px_#FFFFB3]" />
                </div>

                <h3 className="font-display text-2xl font-bold text-[#FFFFB3]">
                  Cross-Space Foresight Before Departure
                </h3>

                <div className="space-y-3 text-xs sm:text-sm text-[#FFFFB3]/80">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-[#DCAB6B] shrink-0 mt-0.5" />
                    <span>
                      <strong>DigitalShield</strong> extracts <em>&ldquo;Rajiv Chowk Exit 4&rdquo;</em>{" "}
                      from a coercive DM.
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#DCAB6B] shrink-0 mt-0.5" />
                    <span>
                      <strong>Physical Safety</strong> flags a dark-zone cluster along Sector 18
                      underpass.
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#FFFFB3] shrink-0 mt-0.5" />
                    <span>
                      <strong>Intelligence Engine</strong> reroutes you via 24x7 guarded hubs,
                      locks SHA-256 evidence, and pre-alerts your trusted circle.
                    </span>
                  </div>
                </div>

                <Link
                  href="/intelligence"
                  className="inline-flex items-center gap-2 text-xs font-mono-tech text-[#DCAB6B] hover:text-[#FFFFB3] transition-colors pt-1"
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
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-24 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-3">
            <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#DCAB6B]">
              Three Interconnected Pillars
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#FFFFB3]">
              Built for Prevention, Explainability &amp; Speed.
            </h2>
          </div>
          <p className="text-sm text-[#FFFFB3]/65 max-w-md">
            Explore live working prototypes of all three safety engines—backed by real API routes
            and SQLite persistence.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Pillar 1: Physical Safety */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={SPRING_TACTILE}
          >
            <TiltGlassCard className="p-6 h-full flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-[#6E0D25]/60 border border-[#DCAB6B]/40 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-[#DCAB6B]" />
                  </div>
                  <span className="font-mono-tech text-[11px] px-2.5 py-1 rounded-full border border-[#774E24]/60 text-[#DCAB6B]">
                    PILLAR 01
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#FFFFB3]">
                  Physical Safety Intelligence
                </h3>
                <p className="text-sm text-[#FFFFB3]/70 leading-relaxed">
                  Compare Fastest vs. Safer commuter routes weighted by street lighting, crowd
                  density, verified 24x7 safe havens, and live community incident reports.
                </p>

                {/* Mini route SVG visualization */}
                <div className="rounded-xl bg-[#0B0406]/90 border border-[#774E24]/40 p-3">
                  <svg viewBox="0 0 260 90" className="w-full h-20">
                    <path
                      d="M 16 70 Q 90 80 140 50 T 244 22"
                      fill="none"
                      stroke="#6E0D25"
                      strokeWidth="2.5"
                      strokeDasharray="5 5"
                    />
                    <motion.path
                      d="M 16 70 Q 70 20 135 28 T 244 22"
                      fill="none"
                      stroke="#DCAB6B"
                      strokeWidth="3"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.4, ease: "easeOut" }}
                    />
                    <circle cx="16" cy="70" r="4.5" fill="#FFFFB3" />
                    <circle cx="135" cy="28" r="4.5" fill="#DCAB6B" />
                    <circle cx="244" cy="22" r="4.5" fill="#FFFFB3" />
                    <circle cx="132" cy="54" r="5" fill="#E11D48" opacity="0.8" />
                  </svg>
                  <div className="flex justify-between font-mono-tech text-[10px] text-[#FFFFB3]/65 mt-1">
                    <span>FASTEST: 58/100</span>
                    <span className="text-[#DCAB6B]">SAFER: 92/100</span>
                  </div>
                </div>
              </div>

              <Link
                href="/physical-safety"
                className="inline-flex items-center justify-between px-4 py-3 rounded-xl bg-[#1A080D] border border-[#DCAB6B]/30 hover:border-[#FFFFB3]/60 text-sm font-semibold text-[#FFFFB3] transition-colors"
              >
                <span>Open Safety Map</span>
                <ArrowRight className="w-4 h-4 text-[#DCAB6B]" />
              </Link>
            </TiltGlassCard>
          </motion.div>

          {/* Pillar 2: DigitalShield */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ ...SPRING_TACTILE, delay: 0.08 }}
          >
            <TiltGlassCard className="p-6 h-full flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-[#6E0D25]/60 border border-[#DCAB6B]/40 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-[#DCAB6B]" />
                  </div>
                  <span className="font-mono-tech text-[11px] px-2.5 py-1 rounded-full border border-[#774E24]/60 text-[#DCAB6B]">
                    PILLAR 02
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#FFFFB3]">
                  DigitalShield AI Forensics
                </h3>
                <p className="text-sm text-[#FFFFB3]/70 leading-relaxed">
                  Explainable NLP + Gemini threat analyzer detecting stalking, coercion,
                  doxxing, and impersonation—paired with an immutable SHA-256 Evidence Vault.
                </p>

                {/* Mini threat highlight preview */}
                <div className="rounded-xl bg-[#0B0406]/90 border border-[#774E24]/40 p-3.5 space-y-2">
                  <div className="flex items-center justify-between font-mono-tech text-[10px]">
                    <span className="text-[#DCAB6B]">THREAT SCORE</span>
                    <span className="text-rose-400 font-bold">91 / 100 CRITICAL</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#1F0B10] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: "91%" }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.1 }}
                      className="h-full bg-gradient-to-r from-[#DCAB6B] to-rose-500"
                    />
                  </div>
                  <p className="text-[11px] text-[#FFFFB3]/75 leading-snug">
                    Flagged:{" "}
                    <span className="px-1.5 py-0.5 rounded bg-[#6E0D25]/80 text-[#FFFFB3] border border-rose-500/40">
                      saw you leave Exit 4
                    </span>{" "}
                    +{" "}
                    <span className="px-1.5 py-0.5 rounded bg-[#6E0D25]/80 text-[#FFFFB3] border border-rose-500/40">
                      stop ignoring
                    </span>
                  </p>
                </div>
              </div>

              <Link
                href="/digital-shield"
                className="inline-flex items-center justify-between px-4 py-3 rounded-xl bg-[#1A080D] border border-[#DCAB6B]/30 hover:border-[#FFFFB3]/60 text-sm font-semibold text-[#FFFFB3] transition-colors"
              >
                <span>Analyze a Message</span>
                <ArrowRight className="w-4 h-4 text-[#DCAB6B]" />
              </Link>
            </TiltGlassCard>
          </motion.div>

          {/* Pillar 3: Unified Intelligence */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ ...SPRING_TACTILE, delay: 0.16 }}
          >
            <TiltGlassCard variant="mahogany" className="p-6 h-full flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-[#6E0D25]/70 border border-[#FFFFB3]/40 flex items-center justify-center">
                    <Radar className="w-5 h-5 text-[#FFFFB3]" />
                  </div>
                  <span className="font-mono-tech text-[11px] px-2.5 py-1 rounded-full border border-[#DCAB6B]/60 text-[#FFFFB3]">
                    PILLAR 03
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#FFFFB3]">
                  Unified Intelligence Engine
                </h3>
                <p className="text-sm text-[#FFFFB3]/75 leading-relaxed">
                  Correlates digital threat landmarks with live physical dark-zone clusters to
                  compute a Unified Risk Index and dispatch contextual preventive actions.
                </p>

                {/* Mini neural graph preview */}
                <div className="rounded-xl bg-[#0B0406]/90 border border-[#DCAB6B]/30 p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono-tech">
                    <span className="text-[#DCAB6B]">DIGITAL + PHYSICAL LINK</span>
                    <span className="text-[#FFFFB3]">ACTIVE</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="px-2 py-1 rounded bg-[#6E0D25]/60 text-[10px] font-mono-tech">
                      DM Cue
                    </span>
                    <span className="flex-1 h-px bg-gradient-to-r from-[#6E0D25] via-[#DCAB6B] to-[#FFFFB3] mx-2" />
                    <span className="px-2 py-1 rounded-full bg-[#DCAB6B] text-[#0B0406] font-bold text-[10px] font-mono-tech">
                      93 RISK
                    </span>
                    <span className="flex-1 h-px bg-gradient-to-r from-[#FFFFB3] via-[#DCAB6B] to-[#6E0D25] mx-2" />
                    <span className="px-2 py-1 rounded bg-[#6A381F]/60 text-[10px] font-mono-tech">
                      Underpass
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
        <div className="glass-mahogany rounded-3xl p-8 sm:p-12 relative overflow-hidden flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="pointer-events-none absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#6E0D25]/45 blur-3xl" />
          <div className="space-y-3 max-w-2xl relative z-10">
            <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#DCAB6B]">
              NirbhayaNet Promise
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#FFFFB3]">
              Because safety should have no boundaries.
            </h2>
            <p className="text-sm sm:text-base text-[#FFFFB3]/75">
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
              <ArrowRight className="w-4 h-4 text-[#DCAB6B]" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
