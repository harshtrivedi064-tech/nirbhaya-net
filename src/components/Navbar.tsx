"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Shield,
  MapPin,
  Radar,
  LayoutDashboard,
  Info,
  Lock,
  Menu,
  X,
  Sparkles,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: Sparkles },
  { href: "/physical-safety", label: "Physical Safety", icon: MapPin },
  { href: "/digital-shield", label: "DigitalShield", icon: Shield },
  { href: "/intelligence", label: "Intelligence", icon: Radar },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/about", label: "About", icon: Info },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth")
      .then((r) => r.json())
      .then((data) => {
        if (active && data?.user?.name) {
          setUserName(data.user.name);
        } else if (active) {
          setUserName(null);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-[#DCAB6B]/20 bg-[#0B0406]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-[#6E0D25] to-[#1A080E] border border-[#DCAB6B]/45 flex items-center justify-center shadow-[0_0_24px_rgba(110,13,37,0.55)] group-hover:border-[#FFFFB3]/60 transition-colors">
            <Shield className="w-5 h-5 text-[#DCAB6B] group-hover:text-[#FFFFB3] transition-colors" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#FFFFB3] shadow-[0_0_10px_#FFFFB3]" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold tracking-[0.12em] text-base sm:text-lg text-[#FFFFB3] leading-none">
              NIRBHAYANET
            </span>
            <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#DCAB6B]/80 uppercase mt-1">
              Safety Without Boundaries
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1 p-1.5 rounded-full bg-[#14060A]/90 border border-[#774E24]/45">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-3.5 py-2 rounded-full text-xs font-medium tracking-wide transition-colors flex items-center gap-1.5 ${
                  isActive
                    ? "text-[#0B0406]"
                    : "text-[#FFFFB3]/75 hover:text-[#FFFFB3]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#DCAB6B] to-[#FFFFB3] shadow-[0_0_20px_rgba(220,171,107,0.35)]"
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/auth"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border border-[#DCAB6B]/40 bg-[#6E0D25]/35 text-[#FFFFB3] hover:bg-[#6E0D25]/65 hover:border-[#FFFFB3]/50 transition-all"
          >
            <Lock className="w-3.5 h-3.5 text-[#DCAB6B]" />
            <span>{userName ? userName.split(" ")[0] : "Member Access"}</span>
          </Link>

          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2.5 rounded-xl border border-[#774E24]/50 bg-[#14060A] text-[#FFFFB3] hover:border-[#DCAB6B]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden border-t border-[#774E24]/40 bg-[#0B0406]/95 backdrop-blur-2xl overflow-hidden"
          >
            <div className="px-4 py-4 flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-gradient-to-r from-[#6E0D25]/80 to-[#6A381F]/60 text-[#FFFFB3] border border-[#DCAB6B]/40"
                        : "text-[#FFFFB3]/75 hover:bg-[#14060A] hover:text-[#FFFFB3]"
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[#DCAB6B]" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <Link
                href="/auth"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex items-center justify-center gap-2 px-4 py-3 rounded-xl btn-gold text-sm font-semibold"
              >
                <Lock className="w-4 h-4" />
                <span>{userName ? `Signed in: ${userName}` : "Sign In / Demo Access"}</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
