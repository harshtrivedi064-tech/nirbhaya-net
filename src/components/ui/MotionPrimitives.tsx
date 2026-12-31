"use client";

import { useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";

export const SPRING_TACTILE = { type: "spring" as const, stiffness: 260, damping: 24 };

export function TiltGlassCard({
  children,
  className = "",
  variant = "regal",
}: {
  children: ReactNode;
  className?: string;
  variant?: "regal" | "mahogany";
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setRotate({ x: -py * 6, y: px * 6 });
  };

  const reset = () => setRotate({ x: 0, y: 0 });

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      whileHover={{ y: -4 }}
      animate={{ rotateX: rotate.x, rotateY: rotate.y }}
      transition={SPRING_TACTILE}
      style={{ transformStyle: "preserve-3d" }}
      className={`${
        variant === "mahogany" ? "glass-mahogany" : "glass-regal"
      } rounded-2xl transition-shadow hover:shadow-[0_24px_55px_rgba(240,194,118,0.18)] ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function FloatingMotion({
  children,
  className = "",
  amplitude = 6,
  duration = 4.5,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  amplitude?: number;
  duration?: number;
  delay?: number;
}) {
  return (
    <motion.div
      animate={{ y: [0, -amplitude, 0] }}
      transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MagneticButton({
  children,
  className = "",
  onClick,
  type = "button",
  disabled = false,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
    setOffset({ x: dx, y: dy });
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      animate={{ x: offset.x, y: offset.y }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={SPRING_TACTILE}
      className={className}
    >
      {children}
    </motion.button>
  );
}

export function AnimatedGauge({
  value,
  label,
  sublabel,
  tone = "gold",
  size = 152,
}: {
  value: number;
  label: string;
  sublabel?: string;
  tone?: "gold" | "crimson" | "safe";
  size?: number;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const strokeWidth = 11;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 0.75;
  const totalArc = circumference * arcFraction;
  const filledArc = totalArc * (clamped / 100);

  const strokeColor =
    tone === "crimson" ? "#FF4D6D" : tone === "safe" ? "#FFFFC8" : "#F0C276";

  return (
    <div className="relative inline-flex flex-col items-center justify-center">
      <svg width={size} height={size} className="-rotate-[225deg]">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(153, 101, 48, 0.4)"
          strokeWidth={strokeWidth}
          strokeDasharray={`${totalArc} ${circumference}`}
          strokeLinecap="round"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={{ strokeDasharray: `0 ${circumference}` }}
          animate={{ strokeDasharray: `${filledArc} ${circumference}` }}
          transition={{ duration: 0.95, ease: "easeOut" }}
          style={{
            filter: `drop-shadow(0 0 12px ${strokeColor}88)`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pt-2">
        <span className="font-mono-tech text-3xl font-bold text-[#FFFFC8] leading-none">
          {clamped}
        </span>
        <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#F0C276] mt-1.5">
          {label}
        </span>
        {sublabel && (
          <span className="text-[11px] text-[#FFFFC8]/75 mt-0.5">{sublabel}</span>
        )}
      </div>
    </div>
  );
}
