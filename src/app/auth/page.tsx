"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Shield,
  Lock,
  Sparkles,
  KeyRound,
  CheckCircle2,
  LogOut,
  ArrowRight,
  Fingerprint,
} from "lucide-react";
import type { UserProfile } from "@/lib/types";
import { SPRING_TACTILE } from "@/components/ui/MotionPrimitives";

function evaluatePasswordStrength(pw: string): { label: string; score: number } {
  let score = 0;
  if (pw.length >= 6) score += 25;
  if (pw.length >= 10) score += 20;
  if (/[A-Z]/.test(pw)) score += 20;
  if (/[0-9]/.test(pw)) score += 20;
  if (/[^A-Za-z0-9]/.test(pw)) score += 15;
  const label =
    score >= 80 ? "Strong" : score >= 50 ? "Moderate" : score > 0 ? "Weak" : "Empty";
  return { label, score };
}

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [trustedPin, setTrustedPin] = useState("4829");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth")
      .then((r) => r.json())
      .then((data) => {
        setCurrentUser(data.user || null);
        if (data.user) {
          setTwoFactorEnabled(data.user.twoFactorEnabled);
        }
      })
      .finally(() => setLoadingSession(false));
  }, []);

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: mode,
          name,
          email,
          password,
          twoFactorEnabled,
          trustedPin: mode === "register" ? trustedPin : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
      } else {
        setCurrentUser(data.user);
        router.push("/dashboard");
        router.refresh();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "demo" }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setCurrentUser(data.user);
        router.push("/dashboard");
        router.refresh();
      } else {
        setError(data.error || "Could not sign in to demo account.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setCurrentUser(null);
    setNotice("Signed out cleanly.");
    router.refresh();
  };

  const handleUpdateSecurity = async () => {
    setSubmitting(true);
    setNotice(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "updateSecurity",
          twoFactorEnabled,
          trustedPin: trustedPin.length >= 4 ? trustedPin : undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setCurrentUser(data.user);
        setNotice("Account security & Trusted PIN settings saved.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Brand & Security Split Panel */}
        <div className="lg:col-span-5 glass-mahogany rounded-3xl p-7 sm:p-9 flex flex-col justify-between gap-8 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#6E0D25]/50 blur-3xl" />

          <div className="space-y-5 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0B0406]/80 border border-[#DCAB6B]/35 font-mono-tech text-[11px] text-[#DCAB6B]">
              <Fingerprint className="w-3.5 h-3.5" />
              <span>ZERO-TRUST MEMBER ACCESS</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#FFFFB3] leading-tight">
              Protected Identity. Encrypted Evidence.
            </h1>
            <p className="text-sm text-[#FFFFB3]/75 leading-relaxed">
              Your NirbhayaNet account isolates your Evidence Vault, trusted emergency circle, and
              saved safe corridors behind scrypt-hashed credentials, optional 2FA, and a silent
              Trusted PIN.
            </p>
          </div>

          <div className="space-y-4 relative z-10">
            <div className="p-4 rounded-2xl bg-[#0B0406]/85 border border-[#DCAB6B]/35 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[11px] text-[#DCAB6B] uppercase">
                  Hackathon Judge Fast-Track
                </span>
                <Sparkles className="w-4 h-4 text-[#FFFFB3]" />
              </div>
              <p className="text-xs text-[#FFFFB3]/75">
                Explore pre-seeded evidence records, trusted contacts, and saved commute corridors
                with a single click.
              </p>
              <button
                type="button"
                disabled={submitting}
                onClick={handleDemoLogin}
                className="w-full btn-gold py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2"
              >
                <KeyRound className="w-4 h-4" />
                <span>1-Click Demo Account Login (Ananya Sharma)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Auth / Session Security Panel */}
        <div className="lg:col-span-7 glass-regal rounded-3xl p-7 sm:p-9 space-y-6">
          {loadingSession ? (
            <div className="py-16 text-center text-sm text-[#FFFFB3]/65">
              Verifying session...
            </div>
          ) : currentUser ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#6E0D25]/70 border border-[#FFFFB3]/40 flex items-center justify-center">
                    <Shield className="w-6 h-6 text-[#FFFFB3]" />
                  </div>
                  <div>
                    <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#DCAB6B]">
                      Active Authenticated Session
                    </span>
                    <h2 className="font-display text-2xl font-bold text-[#FFFFB3]">
                      {currentUser.name}
                    </h2>
                    <p className="font-mono-tech text-xs text-[#FFFFB3]/65">
                      {currentUser.email}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-xl border border-[#774E24]/60 text-xs font-semibold text-[#FFFFB3]/80 hover:text-[#FFFFB3] inline-flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5 text-[#DCAB6B]" />
                  <span>Sign Out</span>
                </button>
              </div>

              <div className="p-5 rounded-2xl bg-[#0B0406]/85 border border-[#774E24]/45 space-y-4">
                <h3 className="font-display font-bold text-base text-[#FFFFB3]">
                  Account Security &amp; Trusted-PIN Controls
                </h3>

                <label className="flex items-center justify-between p-3 rounded-xl bg-[#14060A] border border-[#774E24]/35 cursor-pointer">
                  <div>
                    <p className="text-sm font-semibold text-[#FFFFB3]">
                      Two-Factor Vault Protection (2FA)
                    </p>
                    <p className="text-xs text-[#FFFFB3]/60">
                      Require secondary verification before exporting forensic bundles
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={twoFactorEnabled}
                    onChange={(e) => setTwoFactorEnabled(e.target.checked)}
                    className="w-4 h-4 accent-[#DCAB6B]"
                  />
                </label>

                <div>
                  <label className="block font-mono-tech text-[10px] text-[#DCAB6B] mb-1.5">
                    UPDATE TRUSTED SAFETY PIN (4–6 DIGITS)
                  </label>
                  <input
                    type="password"
                    maxLength={6}
                    value={trustedPin}
                    onChange={(e) => setTrustedPin(e.target.value)}
                    className="w-full rounded-xl bg-[#14060A] border border-[#774E24]/60 px-3 py-2.5 text-sm font-mono-tech text-[#FFFFB3]"
                  />
                </div>

                {notice && (
                  <p className="text-xs text-[#FFFFB3] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#DCAB6B]" />
                    <span>{notice}</span>
                  </p>
                )}

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleUpdateSecurity}
                    className="btn-gold px-5 py-2.5 rounded-xl text-xs font-bold"
                  >
                    Save Security Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push("/dashboard")}
                    className="btn-crimson-glass px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2"
                  >
                    <span>Go to Personal Dashboard</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#DCAB6B]" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Animated Mode Toggle */}
              <div className="flex items-center p-1 rounded-full bg-[#0B0406] border border-[#774E24]/50 w-fit">
                {(["login", "register"] as const).map((tab) => {
                  const active = mode === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setMode(tab);
                        setError(null);
                      }}
                      className={`relative px-5 py-2 rounded-full text-xs font-semibold transition-colors ${
                        active ? "text-[#0B0406]" : "text-[#FFFFB3]/75"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="auth-mode-pill"
                          transition={SPRING_TACTILE}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-[#DCAB6B] to-[#FFFFB3]"
                        />
                      )}
                      <span className="relative z-10">
                        {tab === "login" ? "Sign In" : "Create Account"}
                      </span>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "register" && (
                  <div>
                    <label className="block font-mono-tech text-[10px] text-[#DCAB6B] mb-1.5">
                      FULL NAME
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3.5 py-2.5 text-sm text-[#FFFFB3] focus:outline-none focus:border-[#DCAB6B]"
                    />
                  </div>
                )}

                <div>
                  <label className="block font-mono-tech text-[10px] text-[#DCAB6B] mb-1.5">
                    EMAIL ADDRESS
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3.5 py-2.5 text-sm text-[#FFFFB3] focus:outline-none focus:border-[#DCAB6B]"
                  />
                </div>

                <div>
                  <label className="block font-mono-tech text-[10px] text-[#DCAB6B] mb-1.5">
                    PASSWORD
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl bg-[#0B0406] border border-[#774E24]/60 px-3.5 py-2.5 text-sm text-[#FFFFB3] focus:outline-none focus:border-[#DCAB6B]"
                  />

                  {mode === "register" && password.length > 0 && (
                    <div className="mt-2 space-y-1">
                      <div className="h-1.5 rounded-full bg-[#1C0B10] overflow-hidden">
                        <div
                          className="h-full transition-all duration-300 bg-gradient-to-r from-[#6E0D25] via-[#DCAB6B] to-[#FFFFB3]"
                          style={{ width: `${strength.score}%` }}
                        />
                      </div>
                      <p className="font-mono-tech text-[10px] text-[#DCAB6B]">
                        PASSWORD STRENGTH: {strength.label.toUpperCase()} ({strength.score}%)
                      </p>
                    </div>
                  )}
                </div>

                {mode === "register" && (
                  <div className="p-4 rounded-2xl bg-[#0B0406]/85 border border-[#774E24]/45 space-y-3">
                    <label className="flex items-center justify-between text-xs text-[#FFFFB3]/85 cursor-pointer">
                      <span>Enable 2FA Vault Lock on Sign Up</span>
                      <input
                        type="checkbox"
                        checked={twoFactorEnabled}
                        onChange={(e) => setTwoFactorEnabled(e.target.checked)}
                        className="accent-[#DCAB6B]"
                      />
                    </label>
                    <div>
                      <label className="block font-mono-tech text-[10px] text-[#DCAB6B] mb-1">
                        TRUSTED SAFETY PIN (4 DIGITS)
                      </label>
                      <input
                        type="password"
                        maxLength={6}
                        value={trustedPin}
                        onChange={(e) => setTrustedPin(e.target.value)}
                        className="w-full rounded-xl bg-[#14060A] border border-[#774E24]/60 px-3 py-2 text-xs font-mono-tech text-[#FFFFB3]"
                      />
                    </div>
                  </div>
                )}

                {error && (
                  <p className="text-xs text-rose-400 bg-[#6E0D25]/30 border border-rose-500/40 px-3 py-2 rounded-xl">
                    {error}
                  </p>
                )}
                {notice && (
                  <p className="text-xs text-[#FFFFB3] bg-[#DCAB6B]/15 border border-[#DCAB6B]/40 px-3 py-2 rounded-xl">
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full btn-gold py-3 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <Lock className="w-4 h-4" />
                  <span>
                    {submitting
                      ? "Securing Session..."
                      : mode === "login"
                      ? "Sign In to NirbhayaNet"
                      : "Create Protected Account"}
                  </span>
                </button>
              </form>

              <p className="text-[11px] font-mono-tech text-[#FFFFB3]/55 text-center">
                Demo credentials: ananya.sharma@nirbhayanet.demo / SafeSpace#2026
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
