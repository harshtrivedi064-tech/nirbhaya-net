"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

const CIRCUIT_TRACES: Array<{ d: string; node: [number, number]; delay: number }> = [
  // Top-left & Top-right radial traces
  { d: "M 225 186 L 225 130 L 188 94", node: [188, 94], delay: 0 },
  { d: "M 245 186 L 245 112", node: [245, 112], delay: 0.35 },
  { d: "M 265 186 L 265 130 L 302 94", node: [302, 94], delay: 0.7 },
  // Left fan-out traces
  { d: "M 205 202 L 154 202 L 116 164 L 116 132", node: [116, 132], delay: 0.2 },
  { d: "M 205 218 L 136 218 L 106 188", node: [106, 188], delay: 0.55 },
  { d: "M 205 234 L 132 234 L 108 258", node: [108, 258], delay: 0.9 },
  { d: "M 205 250 L 154 250 L 122 284 L 122 318", node: [122, 318], delay: 1.15 },
  // Right fan-out traces
  { d: "M 285 202 L 336 202 L 374 164 L 374 132", node: [374, 132], delay: 0.25 },
  { d: "M 285 218 L 354 218 L 384 188", node: [384, 188], delay: 0.6 },
  { d: "M 285 234 L 358 234 L 382 258", node: [382, 258], delay: 0.95 },
  { d: "M 285 250 L 336 250 L 368 284 L 368 318", node: [368, 318], delay: 1.2 },
  // Bottom traces
  { d: "M 225 270 L 225 326 L 182 368", node: [182, 368], delay: 0.45 },
  { d: "M 245 270 L 245 392", node: [245, 392], delay: 0.8 },
  { d: "M 265 270 L 265 326 L 308 368", node: [308, 368], delay: 1.1 },
];

const STARS: Array<[number, number, number]> = [
  [36, 72, 2.2],
  [84, 34, 1.6],
  [412, 66, 2.4],
  [448, 152, 1.8],
  [46, 336, 2.0],
  [436, 348, 2.2],
  [92, 424, 1.5],
  [392, 434, 1.8],
  [245, 18, 2.1],
  [58, 212, 1.4],
  [434, 232, 1.6],
];

export function HeroShield3D() {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [pulseCount, setPulseCount] = useState(0);

  return (
    <motion.div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        setPointer({ x: nx, y: ny });
      }}
      onMouseLeave={() => setPointer({ x: 0, y: 0 })}
      onClick={() => setPulseCount((c) => c + 1)}
      animate={{
        rotateY: pointer.x * 12,
        rotateX: -pointer.y * 10,
      }}
      transition={{ type: "spring", stiffness: 200, damping: 22 }}
      style={{ transformStyle: "preserve-3d" }}
      className="relative w-full h-[390px] sm:h-[450px] lg:h-[510px] flex items-center justify-center cursor-pointer select-none"
    >
      {/* Breathing Crimson & Burnished Gold Aura */}
      <motion.div
        animate={{ scale: [0.95, 1.08, 0.95], opacity: [0.55, 0.85, 0.55] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#9D173A]/45 blur-[95px]" />
        <div className="w-48 h-48 rounded-full bg-[#F0C276]/25 blur-[70px] absolute" />
      </motion.div>

      {/* Continuous Orbital Protective Ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
        className="pointer-events-none absolute w-[330px] h-[330px] sm:w-[410px] sm:h-[410px] rounded-full border border-dashed border-[#F0C276]/25"
      >
        <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#FFFFC8] shadow-[0_0_14px_#FFFFC8]" />
        <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#F0C276] shadow-[0_0_12px_#F0C276]" />
      </motion.div>

      {/* Click-triggered Protective Wave */}
      {pulseCount > 0 && (
        <motion.div
          key={pulseCount}
          initial={{ scale: 0.4, opacity: 0.85 }}
          animate={{ scale: 1.55, opacity: 0 }}
          transition={{ duration: 0.85, ease: "easeOut" }}
          className="pointer-events-none absolute w-72 h-72 rounded-full border-2 border-[#FFFFC8]"
        />
      )}

      <motion.svg
        viewBox="0 0 490 480"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        className="w-full max-w-[460px] h-auto drop-shadow-[0_0_36px_rgba(240,194,118,0.32)] relative z-10"
      >
        <defs>
          <linearGradient id="shieldOutlineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFC8" />
            <stop offset="50%" stopColor="#F0C276" />
            <stop offset="100%" stopColor="#C98A42" />
          </linearGradient>
          <linearGradient id="shieldFillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#561024" stopOpacity="0.84" />
            <stop offset="55%" stopColor="#2A0914" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#120408" stopOpacity="0.95" />
          </linearGradient>
          <filter id="circuitGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Twinkling Starfield Particles */}
        {STARS.map(([sx, sy, sr], idx) => (
          <motion.circle
            key={idx}
            cx={sx}
            cy={sy}
            r={sr}
            fill="#FFFFC8"
            animate={{ opacity: [0.25, 1, 0.25], scale: [0.85, 1.35, 0.85] }}
            transition={{
              duration: 2 + (idx % 4) * 0.55,
              repeat: Infinity,
              delay: idx * 0.2,
            }}
          />
        ))}

        {/* Outer Shield Frame */}
        <path
          d="M 245 36 L 418 76 L 418 232 C 418 338 342 414 245 448 C 148 414 72 338 72 232 L 72 76 Z"
          fill="url(#shieldFillGrad)"
          stroke="url(#shieldOutlineGrad)"
          strokeWidth="3.2"
          filter="url(#circuitGlow)"
        />

        {/* Inner Shield Frame */}
        <path
          d="M 245 52 L 402 88 L 402 230 C 402 326 334 396 245 428 C 156 396 88 326 88 230 L 88 88 Z"
          fill="none"
          stroke="#F0C276"
          strokeOpacity="0.48"
          strokeWidth="1.5"
        />

        {/* Glowing Circuit Traces + Continuous Traveling Data Packets */}
        {CIRCUIT_TRACES.map((trace, i) => (
          <g key={i}>
            <path
              d={trace.d}
              fill="none"
              stroke="#F0C276"
              strokeOpacity="0.54"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <motion.path
              d={trace.d}
              fill="none"
              stroke="#FFFFC8"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="12 88"
              animate={{ strokeDashoffset: [100, 0] }}
              transition={{
                duration: 2.1,
                repeat: Infinity,
                ease: "linear",
                delay: trace.delay,
              }}
              filter="url(#circuitGlow)"
            />
            <motion.circle
              cx={trace.node[0]}
              cy={trace.node[1]}
              r="5.2"
              fill="#FFFFC8"
              stroke="#F0C276"
              strokeWidth="1.8"
              animate={{ scale: [1, 1.25, 1] }}
              transition={{ duration: 2.2, repeat: Infinity, delay: trace.delay }}
              filter="url(#circuitGlow)"
            />
          </g>
        ))}

        {/* Central Processor Square */}
        <rect
          x="203"
          y="184"
          width="84"
          height="84"
          rx="18"
          fill="#1B070E"
          stroke="#FFFFC8"
          strokeWidth="2.8"
          filter="url(#circuitGlow)"
        />
        <rect
          x="212"
          y="193"
          width="66"
          height="66"
          rx="12"
          fill="#8F1434"
          fillOpacity="0.6"
          stroke="#F0C276"
          strokeOpacity="0.6"
          strokeWidth="1.4"
        />

        {/* Luminous Inner Core Shield */}
        <motion.path
          d="M 245 204 L 267 213 L 267 230 C 267 244 257 255 245 260 C 233 255 223 244 223 230 L 223 213 Z"
          fill="#FFFFC8"
          animate={{ opacity: [0.82, 1, 0.82], scale: [0.97, 1.04, 0.97] }}
          transition={{ duration: 2.2, repeat: Infinity }}
          filter="url(#circuitGlow)"
        />
      </motion.svg>

      <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full glass-regal text-[11px] font-mono-tech text-[#FFFFC8] flex items-center gap-2 whitespace-nowrap">
        <Sparkles className="w-3.5 h-3.5 text-[#F0C276]" />
        <span>ACTIVE CIRCUIT SHIELD • MOVE CURSOR OR CLICK TO PULSE</span>
      </div>
    </motion.div>
  );
}
