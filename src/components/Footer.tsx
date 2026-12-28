import Link from "next/link";
import { Shield, Lock, Radar, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#774E24]/35 bg-[#080204] text-[#FFFFB3]/80 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#6E0D25]/70 border border-[#DCAB6B]/40 flex items-center justify-center">
              <Shield className="w-4 h-4 text-[#DCAB6B]" />
            </div>
            <div>
              <p className="font-display font-bold tracking-[0.12em] text-[#FFFFB3]">
                NIRBHAYANET
              </p>
              <p className="font-mono-tech text-[11px] text-[#DCAB6B]">
                One Platform. Every Space. Safer Lives.
              </p>
            </div>
          </div>
          <p className="text-sm text-[#FFFFB3]/65 max-w-md leading-relaxed">
            Bridging physical commute intelligence, explainable cyber-harassment analysis, and
            cross-domain foresight so protection begins before an emergency ever starts.
          </p>
          <p className="font-display text-sm italic text-[#DCAB6B]">
            &ldquo;Because safety should have no boundaries.&rdquo;
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="font-mono-tech text-xs uppercase tracking-widest text-[#DCAB6B]">
            Safety Pillars
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link
                href="/physical-safety"
                className="inline-flex items-center gap-2 hover:text-[#FFFFB3] transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#DCAB6B]" />
                Physical Safety Map
              </Link>
            </li>
            <li>
              <Link
                href="/digital-shield"
                className="inline-flex items-center gap-2 hover:text-[#FFFFB3] transition-colors"
              >
                <Shield className="w-3.5 h-3.5 text-[#DCAB6B]" />
                DigitalShield AI
              </Link>
            </li>
            <li>
              <Link
                href="/intelligence"
                className="inline-flex items-center gap-2 hover:text-[#FFFFB3] transition-colors"
              >
                <Radar className="w-3.5 h-3.5 text-[#DCAB6B]" />
                Intelligence Engine
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="font-mono-tech text-xs uppercase tracking-widest text-[#DCAB6B]">
            Platform
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/dashboard" className="hover:text-[#FFFFB3] transition-colors">
                Personal Safety Dashboard
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#FFFFB3] transition-colors">
                Mission &amp; Architecture
              </Link>
            </li>
            <li>
              <Link
                href="/auth"
                className="inline-flex items-center gap-2 hover:text-[#FFFFB3] transition-colors"
              >
                <Lock className="w-3.5 h-3.5 text-[#DCAB6B]" />
                Account &amp; Demo Access
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#774E24]/25 py-4 px-4 sm:px-6 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono-tech text-[#FFFFB3]/50">
        <span>NIRBHAYANET ECOSYSTEM • SIMULATED SAFETY DEMO DATA ACTIVE</span>
        <span>PRIVACY-FIRST • SHA-256 EVIDENCE INTEGRITY</span>
      </div>
    </footer>
  );
}
