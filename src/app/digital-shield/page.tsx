"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Shield,
  ScanSearch,
  Lock,
  Download,
  Printer,
  Trash2,
  UserCheck,
  AlertOctagon,
  CheckCircle2,
  ArrowRight,
  Copy,
  Check,
  Sparkles,
  FileKey2,
  ImagePlus,
  X,
} from "lucide-react";
import { DIGITAL_SAMPLE_SCENARIOS } from "@/lib/analyzer";
import type {
  DigitalAnalysisResult,
  EvidenceVaultItem,
  HighlightedPhrase,
  ImpersonationCheckResult,
} from "@/lib/types";
import { AnimatedGauge, SPRING_TACTILE } from "@/components/ui/MotionPrimitives";

function HighlightedMessageView({
  message,
  phrases,
}: {
  message: string;
  phrases: HighlightedPhrase[];
}) {
  if (!phrases.length) {
    return <p className="text-sm leading-relaxed text-[#FFFFB3]/90">{message}</p>;
  }

  // Build safe regex matching all trigger phrases
  const escaped = phrases
    .map((p) => p.phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .filter(Boolean);
  if (!escaped.length) {
    return <p className="text-sm leading-relaxed text-[#FFFFB3]/90">{message}</p>;
  }

  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = message.split(regex);

  return (
    <p className="text-sm leading-relaxed text-[#FFFFB3]/90">
      {parts.map((part, idx) => {
        const matched = phrases.find(
          (p) => p.phrase.toLowerCase() === part.toLowerCase()
        );
        if (!matched) return <span key={idx}>{part}</span>;
        return (
          <mark
            key={idx}
            title={`${matched.category}: ${matched.explanation}`}
            className="mx-0.5 px-1.5 py-0.5 rounded bg-[#6E0D25] text-[#FFFFB3] border border-rose-400/55 font-medium shadow-[0_0_12px_rgba(225,29,72,0.3)]"
          >
            {part}
          </mark>
        );
      })}
    </p>
  );
}

export default function DigitalShieldPage() {
  const [message, setMessage] = useState(DIGITAL_SAMPLE_SCENARIOS[0].message);
  const [platform, setPlatform] = useState(DIGITAL_SAMPLE_SCENARIOS[0].platform);
  const [uploadedImage, setUploadedImage] = useState<{
    dataUrl: string;
    mimeType: string;
    name: string;
  } | null>(null);
  const [scanning, setScanning] = useState(false);
  const [analysis, setAnalysis] = useState<DigitalAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedHash, setCopiedHash] = useState(false);

  // Vault state
  const [vaultItems, setVaultItems] = useState<EvidenceVaultItem[]>([]);
  const [savingVault, setSavingVault] = useState(false);
  const [vaultMessage, setVaultMessage] = useState<string | null>(null);

  // Impersonation state
  const [impHandle, setImpHandle] = useState("@ananya.sharma_private");
  const [impClaimedName, setImpClaimedName] = useState("Ananya Sharma");
  const [impPlatform, setImpPlatform] = useState("Instagram");
  const [impAgeDays, setImpAgeDays] = useState(11);
  const [impUsesPhotos, setImpUsesPhotos] = useState(true);
  const [impBioLink, setImpBioLink] = useState(true);
  const [impUrgentDm, setImpUrgentDm] = useState(true);
  const [impResult, setImpResult] = useState<ImpersonationCheckResult | null>(null);
  const [impLoading, setImpLoading] = useState(false);

  const fetchVault = useCallback(async () => {
    const res = await fetch("/api/vault");
    if (res.ok) {
      const data = await res.json();
      setVaultItems(data.items || []);
    }
  }, []);

  const runAnalysis = useCallback(
    async (
      msgText: string,
      plat: string,
      imgOverride?: { dataUrl: string; mimeType: string } | null
    ) => {
      if (!msgText.trim() && !imgOverride?.dataUrl) return;
      setError(null);
      setScanning(true);
      setVaultMessage(null);
      try {
        const [res] = await Promise.all([
          fetch("/api/analyze-message", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: msgText,
              sourcePlatform: plat,
              imageBase64: imgOverride?.dataUrl,
              mimeType: imgOverride?.mimeType,
            }),
          }),
          new Promise((r) => setTimeout(r, 650)), // smooth laser choreography
        ]);
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Analysis failed.");
        } else {
          setAnalysis(json.analysis);
        }
      } catch {
        setError("Network error while analyzing message.");
      } finally {
        setScanning(false);
      }
    },
    []
  );

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError("Please upload a screenshot smaller than 4 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const imgObj = { dataUrl, mimeType: file.type || "image/png", name: file.name };
      setUploadedImage(imgObj);
      setError(null);
      void runAnalysis(message, platform, imgObj);
    };
    reader.readAsDataURL(file);
  };

  const runImpersonationCheck = useCallback(async () => {
    setImpLoading(true);
    try {
      const res = await fetch("/api/analyze-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "impersonation",
          handle: impHandle,
          claimedName: impClaimedName,
          platform: impPlatform,
          accountAgeDays: impAgeDays,
          usesUserPhotos: impUsesPhotos,
          suspiciousBioLink: impBioLink,
          urgentDmRequests: impUrgentDm,
        }),
      });
      const json = await res.json();
      if (res.ok) setImpResult(json.impersonation);
    } finally {
      setImpLoading(false);
    }
  }, [
    impHandle,
    impClaimedName,
    impPlatform,
    impAgeDays,
    impUsesPhotos,
    impBioLink,
    impUrgentDm,
  ]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const [vaultRes, analyzeRes, impRes] = await Promise.all([
          fetch("/api/vault"),
          fetch("/api/analyze-message", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: DIGITAL_SAMPLE_SCENARIOS[0].message,
              sourcePlatform: DIGITAL_SAMPLE_SCENARIOS[0].platform,
            }),
          }),
          fetch("/api/analyze-message", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              mode: "impersonation",
              handle: "@ananya.sharma_private",
              claimedName: "Ananya Sharma",
              platform: "Instagram",
              accountAgeDays: 11,
              usesUserPhotos: true,
              suspiciousBioLink: true,
              urgentDmRequests: true,
            }),
          }),
        ]);
        if (!active) return;
        if (vaultRes.ok) {
          const v = await vaultRes.json();
          setVaultItems(v.items || []);
        }
        if (analyzeRes.ok) {
          const a = await analyzeRes.json();
          setAnalysis(a.analysis || null);
        }
        if (impRes.ok) {
          const im = await impRes.json();
          setImpResult(im.impersonation || null);
        }
      } catch {
        // ignore transient mount fetch errors
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  const handleSaveToVault = async () => {
    if (!analysis) return;
    setSavingVault(true);
    setVaultMessage(null);
    try {
      const res = await fetch("/api/vault", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${analysis.sourcePlatform} • ${analysis.categories[0]} Capture`,
          sourcePlatform: analysis.sourcePlatform,
          messageExcerpt: analysis.message,
          severityScore: analysis.severityScore,
          categories: analysis.categories,
          sha256Hash: analysis.sha256Hash,
          reasoning: analysis.reasoning,
          status: analysis.severityScore >= 80 ? "Verified" : "Preserved",
        }),
      });
      if (res.ok) {
        setVaultMessage("Preserved with SHA-256 integrity hash in Evidence Vault.");
        await fetchVault();
      }
    } finally {
      setSavingVault(false);
    }
  };

  const handleDeleteVault = async (id: string) => {
    await fetch(`/api/vault?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await fetchVault();
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      platform: "NirbhayaNet DigitalShield Evidence Vault",
      records: vaultItems,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nirbhayanet-evidence-vault-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyHash = async (hash: string) => {
    await navigator.clipboard.writeText(hash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 1800);
  };

  const gaugeTone = useMemo(() => {
    if (!analysis) return "gold";
    if (analysis.severityScore >= 60) return "crimson";
    if (analysis.severityScore < 20) return "safe";
    return "gold";
  }, [analysis]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#DCAB6B]">
            Pillar 02 • DigitalShield Explainable Forensics
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#FFFFB3]">
            AI Threat Analyzer &amp; Evidence Vault
          </h1>
          <p className="text-sm text-[#FFFFB3]/70 max-w-2xl">
            Paste any DM, SMS, or email—or launch a sample scenario below—to inspect phrase-level
            threat reasoning, impersonation indicators, and SHA-256 evidence preservation.
          </p>
        </div>

        <Link
          href="/intelligence"
          className="btn-crimson-glass px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 self-start"
        >
          <span>Correlate in Intelligence Engine</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#DCAB6B]" />
        </Link>
      </div>

      {/* 1. ANALYZER WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input & Sample Scenarios */}
        <div className="lg:col-span-5 glass-regal rounded-3xl p-5 sm:p-6 space-y-5 relative overflow-hidden">
          <div className="space-y-2">
            <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#DCAB6B]">
              1-Click Threat Scenarios
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DIGITAL_SAMPLE_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setMessage(sc.message);
                    setPlatform(sc.platform);
                    runAnalysis(sc.message, sc.platform);
                  }}
                  className="text-left p-2.5 rounded-xl bg-[#0B0406]/85 border border-[#774E24]/45 hover:border-[#DCAB6B] transition-colors"
                >
                  <p className="text-xs font-semibold text-[#FFFFB3]">{sc.label}</p>
                  <p className="font-mono-tech text-[10px] text-[#DCAB6B] mt-0.5">{sc.tag}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-mono-tech text-[11px] uppercase tracking-wider text-[#DCAB6B]">
                Source Platform
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="rounded-lg bg-[#0B0406] border border-[#774E24]/60 px-3 py-1.5 text-xs text-[#FFFFB3]"
              >
                <option>Instagram DM</option>
                <option>Telegram</option>
                <option>WhatsApp</option>
                <option>Email</option>
                <option>SMS</option>
                <option>Slack / Team Chat</option>
              </select>
            </div>

            <div className="relative">
              <textarea
                rows={6}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Paste suspicious message, DM, or threat excerpt..."
                className="w-full rounded-2xl bg-[#0B0406]/90 border border-[#774E24]/60 p-4 text-sm text-[#FFFFB3] placeholder:text-[#FFFFB3]/35 focus:outline-none focus:border-[#DCAB6B]"
              />

              {/* Animated Scanning Laser Sweep */}
              <AnimatePresence>
                {scanning && (
                  <motion.div
                    initial={{ top: "0%", opacity: 0.9 }}
                    animate={{ top: ["0%", "92%", "0%"] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
                    className="pointer-events-none absolute inset-x-2 h-1 rounded-full bg-gradient-to-r from-transparent via-[#FFFFB3] to-transparent shadow-[0_0_20px_#DCAB6B]"
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Screenshot / Chat Image Upload (Gemini Vision) */}
            <div className="rounded-2xl border border-dashed border-[#F0C276]/45 bg-[#120509]/70 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#FFFFC8] cursor-pointer hover:text-[#F0C276] transition-colors">
                  <ImagePlus className="w-4 h-4 text-[#F0C276]" />
                  <span>Upload Threat Screenshot (PNG / JPG)</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImageFile}
                    className="hidden"
                  />
                </label>
                {uploadedImage && (
                  <button
                    type="button"
                    onClick={() => setUploadedImage(null)}
                    className="text-[11px] font-mono-tech text-rose-300 inline-flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              {uploadedImage ? (
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={uploadedImage.dataUrl}
                    alt="Uploaded threat screenshot"
                    className="w-16 h-16 object-cover rounded-xl border border-[#F0C276]/50"
                  />
                  <div className="text-[11px] text-[#FFFFC8]/80 min-w-0">
                    <p className="font-semibold truncate">{uploadedImage.name}</p>
                    <p className="text-[#F0C276]">
                      Ready for Gemini Vision OCR + SHA-256 hash
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-[#FFFFC8]/60">
                  Upload Instagram, WhatsApp, or Telegram chat screenshots for AI OCR +
                  forensic hashing.
                </p>
              )}
            </div>

            {error && <p className="text-xs text-rose-400">{error}</p>}

            <button
              type="button"
              disabled={scanning}
              onClick={() => runAnalysis(message, platform, uploadedImage)}
              className="w-full btn-gold py-3 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <ScanSearch className="w-4 h-4" />
              <span>{scanning ? "Scanning Lexical & Context Signals..." : "Run Explainable Threat Scan"}</span>
            </button>
          </div>
        </div>

        {/* Right: Explainable Output */}
        <div className="lg:col-span-7 glass-mahogany rounded-3xl p-5 sm:p-6 space-y-6">
          {!analysis ? (
            <div className="py-16 text-center text-sm text-[#FFFFB3]/65">
              Run a scan to inspect explainable threat scoring and trigger highlights.
            </div>
          ) : (
            <>
              {/* Score + Categories + Engine Tag */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-5 border-b border-[#774E24]/40">
                <div className="flex items-center gap-5">
                  <AnimatedGauge
                    value={analysis.severityScore}
                    label={analysis.riskLevel}
                    sublabel="Severity / 100"
                    tone={gaugeTone}
                    size={136}
                  />
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tech text-[10px] px-2.5 py-1 rounded-full bg-[#120509] border border-[#F0C276]/55 text-[#F0C276] uppercase">
                        {analysis.analyzedBy === "gemini"
                          ? "Gemini 2.5 AI + Hash"
                          : "Explainable NLP Engine"}
                      </span>
                      <span className="font-mono-tech text-[10px] px-2.5 py-1 rounded-full bg-[#8F1434]/60 border border-[#F0C276]/35 text-[#FFFFC8]">
                        {analysis.confidenceScore}% CONFIDENCE
                      </span>
                      {analysis.imageAnalyzed && (
                        <span className="font-mono-tech text-[10px] px-2.5 py-1 rounded-full bg-[#F0C276]/20 border border-[#F0C276]/55 text-[#FFFFC8]">
                          SCREENSHOT FORENSICS
                        </span>
                      )}
                      <span className="font-mono-tech text-[10px] text-[#FFFFC8]/75">
                        {analysis.sourcePlatform}
                      </span>
                    </div>

                    <p className="text-xs text-[#F0C276] font-semibold">
                      Tone: {analysis.detectedTone}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {analysis.categories.map((cat) => (
                        <span
                          key={cat}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                            cat === "Safe"
                              ? "bg-[#FFFFB3]/15 border-[#FFFFB3]/40 text-[#FFFFB3]"
                              : "bg-[#6E0D25]/70 border-rose-400/45 text-[#FFFFB3]"
                          }`}
                        >
                          {cat}
                        </span>
                      ))}
                    </div>

                    {(analysis.extractedLocations.length > 0 ||
                      analysis.extractedTimeCues.length > 0) && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {analysis.extractedLocations.map((loc) => (
                          <span
                            key={loc}
                            className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#DCAB6B]/20 text-[#DCAB6B] border border-[#DCAB6B]/35"
                          >
                            LOC: {loc}
                          </span>
                        ))}
                        {analysis.extractedTimeCues.map((t) => (
                          <span
                            key={t}
                            className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#774E24]/40 text-[#FFFFB3] border border-[#774E24]"
                          >
                            TIME: {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={savingVault}
                  onClick={handleSaveToVault}
                  className="btn-gold px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 shrink-0"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{savingVault ? "Locking..." : "Preserve in Vault"}</span>
                </button>
              </div>

              {vaultMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 rounded-xl bg-[#FFFFB3]/10 border border-[#FFFFB3]/45 text-xs text-[#FFFFB3] flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#DCAB6B]" />
                  <span>{vaultMessage}</span>
                </motion.div>
              )}

              {/* Highlighted Message & Explainable Reasoning */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#DCAB6B]">
                    Highlighted Trigger Phrases
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyHash(analysis.sha256Hash)}
                    className="font-mono-tech text-[10px] text-[#FFFFB3]/70 hover:text-[#FFFFB3] inline-flex items-center gap-1.5"
                  >
                    {copiedHash ? (
                      <Check className="w-3 h-3 text-[#DCAB6B]" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>SHA-256: {analysis.sha256Hash.slice(0, 14)}...</span>
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-[#0B0406]/90 border border-[#774E24]/50">
                  <HighlightedMessageView
                    message={analysis.message}
                    phrases={analysis.highlightedPhrases}
                  />
                </div>

                <p className="text-xs sm:text-sm text-[#FFFFC8]/90 leading-relaxed">
                  <strong className="text-[#F0C276]">Intent &amp; AI Reasoning: </strong>
                  {analysis.intentSummary} {analysis.reasoning}
                </p>

                {/* Multi-Dimensional Risk Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    {
                      label: "Psych Pressure",
                      val: analysis.dimensionScores.psychologicalPressure,
                    },
                    {
                      label: "Physical Stalking",
                      val: analysis.dimensionScores.physicalStalkingRisk,
                    },
                    {
                      label: "Privacy / Doxx",
                      val: analysis.dimensionScores.privacyDoxxingRisk,
                    },
                    {
                      label: "Identity Clone",
                      val: analysis.dimensionScores.identityDeceptionRisk,
                    },
                  ].map((dim) => (
                    <div
                      key={dim.label}
                      className="p-2.5 rounded-xl bg-[#120509]/90 border border-[#F0C276]/25 space-y-1.5"
                    >
                      <div className="flex items-center justify-between font-mono-tech text-[10px]">
                        <span className="text-[#FFFFC8]/75">{dim.label}</span>
                        <span className="text-[#F0C276] font-bold">{dim.val}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#2A0E17] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#F0C276] to-[#FF4D6D]"
                          style={{ width: `${dim.val}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {analysis.highlightedPhrases.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {analysis.highlightedPhrases.map((p, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-[#0B0406]/80 border border-[#6E0D25]/60 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tech text-xs font-bold text-[#FFFFB3]">
                            &ldquo;{p.phrase}&rdquo;
                          </span>
                          <span className="font-mono-tech text-[10px] text-[#DCAB6B]">
                            {p.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#FFFFB3]/65">{p.explanation}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recommended Actions */}
              <div className="space-y-2.5">
                <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#DCAB6B]">
                  Recommended Next Actions
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {analysis.recommendedActions.map((act) => (
                    <div
                      key={act.id}
                      className="p-3.5 rounded-xl bg-[#0B0406]/75 border border-[#774E24]/45 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#FFFFB3]">{act.title}</span>
                        <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#6E0D25]/60 text-[#DCAB6B]">
                          {act.priority}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#FFFFB3]/70 leading-relaxed">
                        {act.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Helpline & Legal Guidance */}
              <div className="p-3.5 rounded-2xl bg-[#120509]/90 border border-[#F0C276]/40 text-xs text-[#FFFFC8]/90 leading-relaxed">
                <strong className="text-[#F0C276]">Helpline &amp; Escalation Guidance: </strong>
                {analysis.helplineGuidance}
              </div>
            </>
          )}
        </div>
      </div>

      {/* 2. IMPERSONATION CHECK PANEL & EVIDENCE VAULT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Impersonation Risk Inspector */}
        <div className="lg:col-span-5 glass-regal rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#6E0D25]/60 border border-[#DCAB6B]/40 flex items-center justify-center">
              <UserCheck className="w-5 h-5 text-[#DCAB6B]" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#FFFFB3]">
                Impersonation Check Panel
              </h2>
              <p className="text-xs text-[#FFFFB3]/65">
                Evaluate suspicious clone handles &amp; metadata signals
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-mono-tech text-[10px] text-[#DCAB6B] mb-1">
                  SUSPECT HANDLE
                </label>
                <input
                  type="text"
                  value={impHandle}
                  onChange={(e) => setImpHandle(e.target.value)}
                  className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3 py-2 text-xs text-[#FFFFB3]"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-[10px] text-[#DCAB6B] mb-1">
                  PLATFORM
                </label>
                <select
                  value={impPlatform}
                  onChange={(e) => setImpPlatform(e.target.value)}
                  className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3 py-2 text-xs text-[#FFFFB3]"
                >
                  <option>Instagram</option>
                  <option>Telegram</option>
                  <option>X / Twitter</option>
                  <option>LinkedIn</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-mono-tech text-[10px] text-[#DCAB6B] mb-1">
                  REAL IDENTITY
                </label>
                <input
                  type="text"
                  value={impClaimedName}
                  onChange={(e) => setImpClaimedName(e.target.value)}
                  className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3 py-2 text-xs text-[#FFFFB3]"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-[10px] text-[#DCAB6B] mb-1">
                  ACCOUNT AGE (DAYS)
                </label>
                <input
                  type="number"
                  min={1}
                  value={impAgeDays}
                  onChange={(e) => setImpAgeDays(Number(e.target.value))}
                  className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3 py-2 text-xs text-[#FFFFB3]"
                />
              </div>
            </div>

            <div className="space-y-2 pt-1 text-xs text-[#FFFFB3]/80">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={impUsesPhotos}
                  onChange={(e) => setImpUsesPhotos(e.target.checked)}
                  className="accent-[#DCAB6B]"
                />
                <span>Reuses personal avatar / mirrored photos</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={impBioLink}
                  onChange={(e) => setImpBioLink(e.target.checked)}
                  className="accent-[#DCAB6B]"
                />
                <span>Unverified external redirect link in bio</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={impUrgentDm}
                  onChange={(e) => setImpUrgentDm(e.target.checked)}
                  className="accent-[#DCAB6B]"
                />
                <span>Sends urgent money/photo DMs to contacts</span>
              </label>
            </div>

            <button
              type="button"
              onClick={runImpersonationCheck}
              disabled={impLoading}
              className="w-full btn-crimson-glass py-2.5 rounded-xl text-xs font-semibold"
            >
              {impLoading ? "Checking Profile Signals..." : "Inspect Impersonation Risk"}
            </button>
          </div>

          {impResult && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={SPRING_TACTILE}
              className="p-4 rounded-2xl bg-[#0B0406]/90 border border-[#774E24]/50 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-display font-bold text-sm text-[#FFFFB3]">
                  {impResult.verdict}
                </span>
                <span className="font-mono-tech text-xs px-2.5 py-0.5 rounded-full bg-[#6E0D25] text-[#FFFFB3]">
                  {impResult.riskScore}/100
                </span>
              </div>
              <p className="text-xs text-[#FFFFB3]/75">{impResult.summary}</p>
              <div className="space-y-1.5">
                {impResult.indicators.map((ind, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 text-[11px] text-[#FFFFB3]/80"
                  >
                    {ind.status === "flagged" ? (
                      <AlertOctagon className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                    ) : ind.status === "caution" ? (
                      <Sparkles className="w-3.5 h-3.5 text-[#DCAB6B] shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#FFFFB3] shrink-0 mt-0.5" />
                    )}
                    <span>
                      <strong className="text-[#DCAB6B]">{ind.label}:</strong> {ind.detail}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Encrypted Evidence Vault */}
        <div className="lg:col-span-7 glass-regal rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#6E0D25]/60 border border-[#DCAB6B]/40 flex items-center justify-center">
                <FileKey2 className="w-5 h-5 text-[#DCAB6B]" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#FFFFB3]">
                  Encrypted Evidence Vault ({vaultItems.length})
                </h2>
                <p className="text-xs text-[#FFFFB3]/65">
                  Immutable SHA-256 timestamped captures persisted in SQLite
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="px-3 py-2 rounded-xl bg-[#0B0406] border border-[#DCAB6B]/40 text-xs font-semibold text-[#FFFFB3] hover:border-[#FFFFB3] inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-[#DCAB6B]" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-2 rounded-xl bg-[#0B0406] border border-[#774E24]/60 text-xs font-semibold text-[#FFFFB3]/80 hover:text-[#FFFFB3] inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5 text-[#DCAB6B]" />
                <span>Print Report</span>
              </button>
            </div>
          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {vaultItems.length === 0 ? (
              <div className="p-8 text-center rounded-2xl border border-[#774E24]/35 text-xs text-[#FFFFB3]/60">
                No preserved items yet. Analyze a message above and click &ldquo;Preserve in
                Vault&rdquo;.
              </div>
            ) : (
              vaultItems.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-[#0B0406]/85 border border-[#774E24]/45 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-[#DCAB6B]" />
                      <span className="font-display font-bold text-sm text-[#FFFFB3]">
                        {item.title}
                      </span>
                      <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#6E0D25]/60 text-[#FFFFB3]">
                        SEV {item.severityScore}
                      </span>
                      <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded border border-[#DCAB6B]/35 text-[#DCAB6B]">
                        {item.status}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteVault(item.id)}
                      aria-label="Delete Vault Item"
                      className="p-1.5 rounded-lg text-[#FFFFB3]/45 hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-[#FFFFB3]/80 italic bg-[#14060A] p-2.5 rounded-xl border border-[#774E24]/30">
                    &ldquo;{item.messageExcerpt}&rdquo;
                  </p>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] font-mono-tech text-[#FFFFB3]/55">
                    <span className="truncate">SHA-256: {item.sha256Hash}</span>
                    <span className="shrink-0">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
