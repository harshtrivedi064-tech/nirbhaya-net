"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Shield,
  Lock,
  Eye,
  Cpu,
  Users,
  FileKey2,
  ArrowRight,
  Sparkles,
  HeartHandshake,
} from "lucide-react";
import { SPRING_TACTILE, TiltGlassCard } from "@/components/ui/MotionPrimitives";

const PHILOSOPHY_CARDS = [
  {
    step: "01",
    title: "Prevention Over Panic",
    body: "Traditional SOS tools wake up after harm begins. NirbhayaNet shifts intervention hours earlier by highlighting unsafe corridors and coercive digital escalation before departure.",
    icon: Sparkles,
  },
  {
    step: "02",
    title: "Explainable, Not Black-Box",
    body: "Every DigitalShield threat score highlights the exact trigger phrases, categories, and physical cues—giving women clarity and confidence instead of opaque risk numbers.",
    icon: Eye,
  },
  {
    step: "03",
    title: "Privacy-First Ownership",
    body: "Evidence Vault items, trusted contacts, and route history remain strictly user-controlled. Nothing is broadcast publicly without explicit member consent.",
    icon: Lock,
  },
];

const ARCHITECTURE_LAYERS = [
  {
    name: "Physical Corridor Mesh",
    desc: "Blends street-lighting metadata, crowd density, verified 24x7 safe-haven hubs, and community hazard pins into safer route recommendations.",
    badge: "PILLAR 01",
    icon: Users,
  },
  {
    name: "DigitalShield Forensics",
    desc: "Combines Gemini structured safety reasoning with a deterministic NLP fallback engine to detect stalking, coercion, doxxing, and impersonation.",
    badge: "PILLAR 02",
    icon: Shield,
  },
  {
    name: "Cross-Domain Correlation",
    desc: "Extracts spatial & temporal cues from online harassment and matches them against physical incident clusters in real time.",
    badge: "PILLAR 03",
    icon: Cpu,
  },
  {
    name: "SHA-256 Evidence Integrity",
    desc: "Generates tamper-evident cryptographic hashes at capture time so preserved records are ready for campus cells, HR, or cybercrime reporting.",
    badge: "TRUST LAYER",
    icon: FileKey2,
  },
];

const TEAM_MEMBERS = [
  {
    name: "Ananya Rao",
    role: "AI & Explainability Lead",
    focus: "NLP Threat Scoring & Gemini Schema Engineering",
    badge: "SAFETY AI",
  },
  {
    name: "Meera Krishnan",
    role: "Spatial Systems Architect",
    focus: "Safe-Haven Routing & Urban Lighting Graph",
    badge: "GEO MESH",
  },
  {
    name: "Riya Deshmukh",
    role: "Security & Cryptography",
    focus: "Evidence Vault Integrity & Privacy-First Auth",
    badge: "ZERO-TRUST",
  },
  {
    name: "Kavita Nair",
    role: "Human-Centered Safety Design",
    focus: "Trauma-Informed UX & Motion Choreography",
    badge: "PRODUCT UX",
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-20">
      {/* Mission Hero */}
      <section className="space-y-6 max-w-4xl">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SPRING_TACTILE}
          className="inline-block font-mono-tech text-xs uppercase tracking-[0.22em] text-[#DCAB6B]"
        >
          About NirbhayaNet
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING_TACTILE, delay: 0.06 }}
          className="font-display text-4xl sm:text-5xl font-extrabold leading-tight text-[#FFFFB3]"
        >
          Safety should not begin at an emergency.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING_TACTILE, delay: 0.12 }}
          className="text-base sm:text-lg text-[#FFFFB3]/75 leading-relaxed"
        >
          Women navigate interconnected risks across messaging apps, workplaces, campuses, and
          evening transit corridors. NirbhayaNet was built around a singular conviction: when
          physical safety intelligence and digital threat forensics collaborate, women gain time,
          context, and agency before danger escalates.
        </motion.p>
      </section>

      {/* Philosophy Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PHILOSOPHY_CARDS.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ ...SPRING_TACTILE, delay: i * 0.08 }}
            >
              <TiltGlassCard className="p-6 h-full space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#6E0D25]/60 border border-[#DCAB6B]/40 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#DCAB6B]" />
                  </div>
                  <span className="font-mono-tech text-xs text-[#DCAB6B]">{card.step}</span>
                </div>
                <h2 className="font-display text-xl font-bold text-[#FFFFB3]">{card.title}</h2>
                <p className="text-sm text-[#FFFFB3]/70 leading-relaxed">{card.body}</p>
              </TiltGlassCard>
            </motion.div>
          );
        })}
      </section>

      {/* Innovation Architecture */}
      <section className="glass-mahogany rounded-3xl p-7 sm:p-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#DCAB6B]">
              Innovation Architecture
            </span>
            <h2 className="font-display text-3xl font-bold text-[#FFFFB3]">
              Privacy-First Preventive Intelligence Stack
            </h2>
          </div>
          <span className="inline-flex items-center gap-2 font-mono-tech text-xs text-[#FFFFB3]/80 px-3.5 py-1.5 rounded-full bg-[#0B0406]/80 border border-[#DCAB6B]/35">
            <HeartHandshake className="w-4 h-4 text-[#DCAB6B]" />
            USER-CONTROLLED DATA
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {ARCHITECTURE_LAYERS.map((layer) => {
            const Icon = layer.icon;
            return (
              <div
                key={layer.name}
                className="p-5 rounded-2xl bg-[#0B0406]/85 border border-[#774E24]/45 flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-[#6E0D25]/60 border border-[#DCAB6B]/40 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#DCAB6B]" />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-bold text-base text-[#FFFFB3]">
                      {layer.name}
                    </h3>
                    <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#6E0D25]/50 text-[#DCAB6B]">
                      {layer.badge}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#FFFFB3]/70 leading-relaxed">
                    {layer.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sustainable B2B2C & Impact Model */}
      <section className="space-y-6">
        <div className="space-y-2">
          <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F0C276]">
            Deployment &amp; Sustainability Model
          </span>
          <h2 className="font-display text-3xl font-bold text-[#FFFFC8]">
            Built to Scale Beyond a Prototype
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              tier: "FREE FOR WOMEN (B2C)",
              title: "Core Commute & DigitalShield",
              points:
                "Free access to safer routes, DigitalShield text/screenshot threat scanning, and trusted circle pre-alerts so cost is never a barrier to safety.",
            },
            {
              tier: "CAMPUS & HOSTELS (B2B)",
              title: "Safe-Campus Institutional Mesh",
              points:
                "Per-campus SaaS license for universities (IITs, coaching hubs in Kanpur/Lucknow) with verified shuttle corridors, ICC-ready evidence exports, and pink-booth telemetry.",
            },
            {
              tier: "ENTERPRISE & MOBILITY (B2B)",
              title: "Night-Shift & API Partnerships",
              points:
                "Safety-compliance dashboards for IT/BPO late-shift teams plus Safer-Route API licensing for cab aggregators and campus transit apps.",
            },
          ].map((item) => (
            <TiltGlassCard key={item.title} className="p-6 space-y-3">
              <span className="font-mono-tech text-[10px] px-2.5 py-1 rounded-full bg-[#8F1434]/75 border border-[#F0C276]/45 text-[#FFFFC8]">
                {item.tier}
              </span>
              <h3 className="font-display text-lg font-bold text-[#FFFFC8]">{item.title}</h3>
              <p className="text-xs sm:text-sm text-[#FFFFC8]/80 leading-relaxed">
                {item.points}
              </p>
            </TiltGlassCard>
          ))}
        </div>
      </section>

      {/* Team Section */}
      <section className="space-y-8">
        <div className="space-y-2">
          <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#DCAB6B]">
            The Builders
          </span>
          <h2 className="font-display text-3xl font-bold text-[#FFFFB3]">
            Team Behind NirbhayaNet
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TEAM_MEMBERS.map((member, idx) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ ...SPRING_TACTILE, delay: idx * 0.06 }}
            >
              <TiltGlassCard className="p-5 h-full flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#6E0D25] to-[#DCAB6B]/60 border border-[#FFFFB3]/40 flex items-center justify-center font-display font-bold text-sm text-[#FFFFB3]">
                      {member.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <span className="font-mono-tech text-[10px] px-2.5 py-1 rounded-full border border-[#DCAB6B]/40 text-[#DCAB6B]">
                      {member.badge}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-[#FFFFB3]">
                      {member.name}
                    </h3>
                    <p className="text-xs font-medium text-[#DCAB6B]">{member.role}</p>
                  </div>
                </div>
                <p className="text-xs text-[#FFFFB3]/65 leading-relaxed">{member.focus}</p>
              </TiltGlassCard>
            </motion.div>
          ))}
        </div>
      </section>

      <div className="flex justify-center pt-4">
        <Link
          href="/intelligence"
          className="btn-gold px-7 py-3.5 rounded-full text-sm font-bold inline-flex items-center gap-2"
        >
          <span>Experience the Live Intelligence Engine</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
