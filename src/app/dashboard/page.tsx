"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Shield,
  Users,
  Plus,
  Trash2,
  Edit3,
  MapPin,
  FileKey2,
  Bell,
  Lock,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import type {
  EmergencyContact,
  EvidenceVaultItem,
  PhysicalIncident,
  RecentScanSummary,
  SavedRouteSummary,
  UserProfile,
} from "@/lib/types";
import { AnimatedGauge } from "@/components/ui/MotionPrimitives";

interface DashboardPayload {
  isAuthenticated: boolean;
  user: UserProfile | null;
  postureScore: number;
  contacts: EmergencyContact[];
  vaultItems: EvidenceVaultItem[];
  recentScans: RecentScanSummary[];
  savedRoutes: SavedRouteSummary[];
  incidents: PhysicalIncident[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);

  // Contact modal/form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [cName, setCName] = useState("");
  const [cRelation, setCRelation] = useState("Trusted Friend");
  const [cPhone, setCPhone] = useState("");
  const [cEmail, setCEmail] = useState("");
  const [cNotify, setCNotify] = useState<"pre_alert" | "escalation_only" | "both">("both");
  const [savingContact, setSavingContact] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard");
      if (res.ok) {
        const json = (await res.json()) as DashboardPayload;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cPhone.trim()) return;
    setSavingContact(true);
    try {
      const res = await fetch("/api/dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId || undefined,
          name: cName,
          relationship: cRelation,
          phone: cPhone,
          email: cEmail,
          notifyMode: cNotify,
        }),
      });
      if (res.ok) {
        setEditingId(null);
        setCName("");
        setCPhone("");
        setCEmail("");
        await loadDashboard();
      }
    } finally {
      setSavingContact(false);
    }
  };

  const handleEditContact = (c: EmergencyContact) => {
    setEditingId(c.id);
    setCName(c.name);
    setCRelation(c.relationship);
    setCPhone(c.phone);
    setCEmail(c.email);
    setCNotify(c.notifyMode);
  };

  const handleDeleteContact = async (id: string) => {
    await fetch(`/api/dashboard?contactId=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await loadDashboard();
  };

  if (loading || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center text-sm text-[#FFFFB3]/70">
        Loading Personal Safety Posture...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Guest vs Authenticated Banner */}
      {!data.isAuthenticated && (
        <div className="rounded-2xl border border-[#DCAB6B]/45 bg-[#6E0D25]/30 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#FFFFB3]/90">
            <Lock className="w-4 h-4 text-[#DCAB6B] shrink-0" />
            <span>
              Viewing <strong>Demo Member Workspace</strong> ({data.user?.name}). Sign in or use
              1-Click Demo Auth to customize your personal session.
            </span>
          </div>
          <Link
            href="/auth"
            className="btn-gold px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <span>Open Auth &amp; 1-Click Login</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Top Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Posture Gauge Card */}
        <div className="lg:col-span-4 glass-mahogany rounded-3xl p-6 flex flex-col items-center justify-between text-center gap-4">
          <div className="w-full flex items-center justify-between text-left">
            <div>
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#DCAB6B]">
                Unified Safety Posture
              </span>
              <h1 className="font-display text-xl font-bold text-[#FFFFB3]">
                {data.user?.name || "Ananya Sharma"}
              </h1>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#FFFFB3]/15 border border-[#FFFFB3]/40 font-mono-tech text-[10px] text-[#FFFFB3]">
              {data.user?.twoFactorEnabled ? "2FA + PIN ACTIVE" : "STANDARD"}
            </span>
          </div>

          <AnimatedGauge
            value={data.postureScore}
            label="Posture"
            sublabel="Preventive Index"
            tone="safe"
            size={158}
          />

          <p className="text-xs text-[#FFFFB3]/75 leading-relaxed">
            Calculated from active trusted circle readiness, saved safe-haven routes, 2FA
            hardening, and recent DigitalShield scans.
          </p>
        </div>

        {/* Recent DigitalShield Scans */}
        <div className="lg:col-span-4 glass-regal rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#FFFFB3] inline-flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#DCAB6B]" />
              <span>Recent Threat Scans</span>
            </h2>
            <Link
              href="/digital-shield"
              className="font-mono-tech text-[10px] text-[#DCAB6B] hover:text-[#FFFFB3]"
            >
              NEW SCAN →
            </Link>
          </div>
          <div className="space-y-2.5">
            {data.recentScans.slice(0, 4).map((scan) => (
              <div
                key={scan.id}
                className="p-3 rounded-xl bg-[#0B0406]/85 border border-[#774E24]/40 space-y-1"
              >
                <div className="flex items-center justify-between font-mono-tech text-[10px]">
                  <span
                    className={
                      scan.severityScore >= 60 ? "text-rose-400 font-bold" : "text-[#FFFFB3]"
                    }
                  >
                    {scan.riskLevel.toUpperCase()} • {scan.severityScore}/100
                  </span>
                  <span className="text-[#FFFFB3]/50">
                    {new Date(scan.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-[#FFFFB3]/80 line-clamp-2">{scan.messagePreview}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Saved Safer Routes */}
        <div className="lg:col-span-4 glass-regal rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#FFFFB3] inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#DCAB6B]" />
              <span>Saved Safe Corridors</span>
            </h2>
            <Link
              href="/physical-safety"
              className="font-mono-tech text-[10px] text-[#DCAB6B] hover:text-[#FFFFB3]"
            >
              OPEN MAP →
            </Link>
          </div>
          <div className="space-y-2.5">
            {data.savedRoutes.map((rt) => (
              <div
                key={rt.id}
                className="p-3.5 rounded-xl bg-[#0B0406]/85 border border-[#774E24]/40 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#FFFFB3]/15 text-[#FFFFB3]">
                    SAFETY {rt.safetyScore}/100
                  </span>
                  <span className="font-mono-tech text-[10px] text-[#DCAB6B]">
                    {rt.durationMin} MIN
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#FFFFB3]">
                  {rt.origin} → {rt.destination}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Trusted Emergency Contacts CRUD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 glass-regal rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Users className="w-5 h-5 text-[#DCAB6B]" />
              <div>
                <h2 className="font-display text-lg font-bold text-[#FFFFB3]">
                  Trusted Emergency Circle ({data.contacts.length})
                </h2>
                <p className="text-xs text-[#FFFFB3]/65">
                  Configure pre-alert check-ins vs. escalation triggers
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {data.contacts.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-2xl bg-[#0B0406]/85 border border-[#774E24]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-sm text-[#FFFFB3]">
                      {c.name}
                    </span>
                    <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#6E0D25]/60 text-[#DCAB6B]">
                      {c.relationship}
                    </span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#FFFFB3]" />
                  </div>
                  <p className="font-mono-tech text-xs text-[#FFFFB3]/75">
                    {c.phone} • {c.email}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] px-2.5 py-1 rounded-full border border-[#DCAB6B]/35 text-[#DCAB6B]">
                    <Bell className="w-3 h-3" />
                    {c.notifyMode === "both"
                      ? "Pre-Alert + Escalation"
                      : c.notifyMode === "pre_alert"
                      ? "Pre-Alert Only"
                      : "Escalation Only"}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleEditContact(c)}
                    className="p-2 rounded-lg border border-[#774E24]/50 text-[#FFFFB3]/75 hover:text-[#FFFFB3]"
                    aria-label="Edit contact"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteContact(c.id)}
                    className="p-2 rounded-lg border border-[#774E24]/50 text-[#FFFFB3]/60 hover:text-rose-400"
                    aria-label="Delete contact"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add / Edit Contact Form */}
        <form
          onSubmit={handleSaveContact}
          className="lg:col-span-5 glass-mahogany rounded-3xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-[#FFFFB3]">
              {editingId ? "Edit Trusted Contact" : "Add Trusted Contact"}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setCName("");
                  setCPhone("");
                  setCEmail("");
                }}
                className="text-xs font-mono-tech text-[#DCAB6B]"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono-tech text-[10px] text-[#DCAB6B] mb-1">
                FULL NAME
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Priya Verma"
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3 py-2 text-xs text-[#FFFFB3]"
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[10px] text-[#DCAB6B] mb-1">
                RELATIONSHIP
              </label>
              <input
                type="text"
                required
                value={cRelation}
                onChange={(e) => setCRelation(e.target.value)}
                className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3 py-2 text-xs text-[#FFFFB3]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono-tech text-[10px] text-[#DCAB6B] mb-1">
                PHONE NUMBER
              </label>
              <input
                type="text"
                required
                placeholder="+91 98..."
                value={cPhone}
                onChange={(e) => setCPhone(e.target.value)}
                className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3 py-2 text-xs text-[#FFFFB3]"
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[10px] text-[#DCAB6B] mb-1">
                EMAIL
              </label>
              <input
                type="email"
                placeholder="priya@example.org"
                value={cEmail}
                onChange={(e) => setCEmail(e.target.value)}
                className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3 py-2 text-xs text-[#FFFFB3]"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono-tech text-[10px] text-[#DCAB6B] mb-1">
              NOTIFICATION PREFERENCE
            </label>
            <select
              value={cNotify}
              onChange={(e) =>
                setCNotify(e.target.value as "pre_alert" | "escalation_only" | "both")
              }
              className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3 py-2 text-xs text-[#FFFFB3]"
            >
              <option value="both">Pre-Alert + Emergency Escalation</option>
              <option value="pre_alert">Preventive Pre-Alert Only</option>
              <option value="escalation_only">Emergency Escalation Only</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={savingContact}
            className="w-full btn-gold py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? "Update Contact" : "Add to Trusted Circle"}</span>
          </button>
        </form>
      </div>

      {/* Unified Reports & Evidence Log */}
      <div className="glass-regal rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileKey2 className="w-5 h-5 text-[#DCAB6B]" />
            <h2 className="font-display text-lg font-bold text-[#FFFFB3]">
              Unified Reports &amp; Evidence Log
            </h2>
          </div>
          <span className="font-mono-tech text-xs text-[#DCAB6B]">
            {data.vaultItems.length} DIGITAL • {data.incidents.length} PHYSICAL
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.vaultItems.map((ev) => (
            <div
              key={ev.id}
              className="p-4 rounded-2xl bg-[#0B0406]/85 border border-[#774E24]/45 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#6E0D25]/60 text-[#FFFFB3]">
                  DIGITAL EVIDENCE • {ev.status.toUpperCase()}
                </span>
                <span className="font-mono-tech text-[10px] text-[#DCAB6B]">
                  SEV {ev.severityScore}/100
                </span>
              </div>
              <p className="font-display font-bold text-sm text-[#FFFFB3]">{ev.title}</p>
              <p className="text-xs text-[#FFFFB3]/70 line-clamp-2">{ev.messageExcerpt}</p>
              <p className="font-mono-tech text-[10px] text-[#FFFFB3]/45 truncate">
                SHA-256: {ev.sha256Hash}
              </p>
            </div>
          ))}

          {data.incidents.slice(0, 4).map((inc) => (
            <div
              key={inc.id}
              className="p-4 rounded-2xl bg-[#0B0406]/85 border border-[#774E24]/45 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#6A381F]/60 text-[#FFFFB3]">
                  PHYSICAL REPORT • {inc.isSimulated ? "BASELINE" : "LIVE"}
                </span>
                <span className="font-mono-tech text-[10px] text-[#DCAB6B]">
                  {inc.area}
                </span>
              </div>
              <p className="font-display font-bold text-sm text-[#FFFFB3]">{inc.title}</p>
              <p className="text-xs text-[#FFFFB3]/70 line-clamp-2">{inc.description}</p>
              <p className="font-mono-tech text-[10px] text-[#FFFFB3]/45">
                {inc.category} • {inc.lightingLevel} Lighting
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
