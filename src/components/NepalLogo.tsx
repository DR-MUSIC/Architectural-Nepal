/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";

export default function NepalLogo() {
  return (
    <div className="relative flex items-center justify-center group select-none">
      {/* Golden pulsing background glow */}
      <div className="absolute -inset-1.5 bg-goldaccent/8 rounded-lg blur-md group-hover:bg-goldaccent/20 transition-all duration-500 ease-out pointer-events-none" />

      {/* SVG Container representing Nepalese architecture & heritage */}
      <motion.svg
        width="42"
        height="42"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 drop-shadow-[0_2px_8px_rgba(192,160,128,0.25)]"
        whileHover={{ scale: 1.06 }}
        transition={{ type: "spring", stiffness: 400, damping: 15 }}
      >
        {/* Fine-line architectural reference grid (circular outer rim) */}
        <motion.circle
          cx="32"
          cy="32"
          r="30"
          stroke="#c0a080"
          strokeWidth="0.5"
          strokeDasharray="2 3"
          className="opacity-40 group-hover:opacity-80 transition-opacity duration-500"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 40, ease: "linear" }}
        />

        {/* Outer solid guide ring */}
        <circle
          cx="32"
          cy="32"
          r="27"
          stroke="rgba(255, 255, 255, 0.08)"
          strokeWidth="1"
        />

        {/* 1. BACKGROUND: The Himalayas (Everest Range) */}
        {/* Left Peak */}
        <motion.polygon
          points="8,48 24,22 36,48"
          fill="rgba(255, 255, 255, 0.03)"
          stroke="rgba(255, 255, 255, 0.15)"
          strokeWidth="1"
          initial={{ opacity: 0.8 }}
          whileHover={{ fill: "rgba(255, 255, 255, 0.06)" }}
        />
        {/* Right Tallest Peak (Mount Everest) */}
        <motion.polygon
          points="20,48 40,14 56,48"
          fill="rgba(192, 160, 128, 0.05)"
          stroke="rgba(192, 160, 128, 0.25)"
          strokeWidth="1"
          initial={{ opacity: 0.9 }}
          whileHover={{ fill: "rgba(192, 160, 128, 0.1)" }}
        />

        {/* Peak Shade/Glow (Everest Snow Cap) */}
        <path
          d="M 36.5,20 L 40,14 L 43.5,20 L 40,24 Z"
          fill="#c0a080"
          className="opacity-70 group-hover:opacity-100 transition-opacity duration-300"
        />

        {/* 2. THE FLAG OF NEPAL: Double Triangle Silhouette (Fine Golden Geometry) */}
        <path
          d="M 12,18 L 26,27 L 16,27 L 30,38 L 12,38 Z"
          stroke="#c0a080"
          strokeWidth="1"
          strokeLinejoin="round"
          className="opacity-30 group-hover:opacity-60 transition-opacity duration-300"
        />

        {/* Nepal Flag Sun and Moon Elements in the Sky of the Logo */}
        {/* Moon (Top Triangle Area) */}
        <path
          d="M 15,22 A 2.2 2.2 0 0 1 18,24.5 A 2 2 0 0 0 15,22"
          fill="#c0a080"
          className="opacity-75 group-hover:opacity-100 transition-opacity"
        />
        {/* Sun (Bottom Triangle Area) */}
        <circle
          cx="17"
          cy="32"
          r="1.8"
          fill="#c0a080"
          className="opacity-75 group-hover:opacity-100 transition-opacity"
        />

        {/* 3. FOREGROUND: Classical Pagoda Temple Structure */}
        {/* Base steps of the temple plinth */}
        <line x1="16" y1="48" x2="48" y2="48" stroke="#c0a080" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="20" y1="51" x2="44" y2="51" stroke="#c0a080" strokeWidth="1" strokeLinecap="round" className="opacity-60" />

        {/* Main Pillar lines */}
        <path d="M 28,48 L 28,34 M 36,48 L 36,34" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />

        {/* Bottom Swooping Roof (Tier 1) */}
        <motion.path
          d="M 18,41 Q 32,31 46,41 Q 32,37 18,41 Z"
          fill="#080808"
          stroke="#c0a080"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Middle Swooping Roof (Tier 2) */}
        <motion.path
          d="M 21,32 Q 32,23 43,32 Q 32,28.5 21,32 Z"
          fill="#080808"
          stroke="#c0a080"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Top Swooping Roof (Tier 3) */}
        <motion.path
          d="M 24,23 Q 32,15 40,23 Q 32,20 24,23 Z"
          fill="#080808"
          stroke="#c0a080"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Gajur (Spire Pinnacle) at the top of the Pagoda */}
        <motion.path
          d="M 32,17 L 32,12"
          stroke="#c0a080"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="32" cy="11.5" r="1.2" fill="#c0a080" />

        {/* Tiny energy pulse animation from the pinnacle when hovering */}
        <motion.circle
          cx="32"
          cy="11.5"
          r="4"
          stroke="#c0a080"
          strokeWidth="0.5"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{
            scale: [0.8, 1.8, 0.8],
            opacity: [0.2, 0.8, 0.2]
          }}
          transition={{
            repeat: Infinity,
            duration: 2.5,
            ease: "easeInOut"
          }}
        />
      </motion.svg>
    </div>
  );
}
