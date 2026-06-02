/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { motion } from "motion/react";
import { DEVELOPER_INFO } from "../data";
import { Code, BookOpen, MapPin, Cpu, Award, Zap, ShieldCheck } from "lucide-react";

interface DeveloperPanelProps {
  onInteractWithCore?: (intensity: number) => void;
  laserColor: "cyan" | "gold" | "coral";
  onChangeLaserColor: (color: "cyan" | "gold" | "coral") => void;
}

export default function DeveloperBadge({
  onInteractWithCore,
  laserColor,
  onChangeLaserColor,
}: DeveloperPanelProps) {
  const dev = DEVELOPER_INFO;
  const [activeSubTab, setActiveSubTab] = useState<"profile" | "skills" | "blueprint">("profile");

  const skillsList = [
    { name: "Three.js / WebGL Rendering", pct: 90, icon: Cpu, color: "text-cyan-400 bg-cyan-500/10" },
    { name: "React 19 & TypeScript", pct: 95, icon: Code, color: "text-blue-400 bg-blue-500/10" },
    { name: "Classical Pagoda Mathematics", pct: 85, icon: BookOpen, color: "text-amber-400 bg-amber-500/10 animate-pulse" },
    { name: "Tailwind UI / Responsive Design", pct: 92, icon: Zap, color: "text-amber-400 bg-amber-500/10" },
  ];

  const statCards = [
    { label: "COOT PURITY", val: "99.4%" },
    { label: "SYS LATENCY", val: "12.8ms" },
    { label: "CORE BUILD", val: "STABLE" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="flex flex-col gap-6"
    >
      {/* 1. Interactive Cyberspace Profile Header */}
      <div className="relative overflow-hidden p-5 rounded-xl border border-white/10 bg-[#080808]/80 backdrop-blur shadow-2xl">
        <div className="absolute top-0 right-0 w-24 h-24 bg-goldaccent/5 rounded-full blur-[40px] pointer-events-none" />
        
        <div className="flex gap-4 items-center">
          {/* Futuristic glowing spinning avatar anchor */}
          <div className="relative shrink-0 select-none">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
              className="absolute -inset-1.5 rounded-full border border-dashed border-goldaccent/40 opacity-70"
            />
            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-stone-900 via-neutral-800 to-stone-950 border border-white/20 flex items-center justify-center font-bold text-xl text-goldaccent shadow-inner">
              {dev.name[0]}
            </div>
            <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-black animate-pulse" />
          </div>

          <div>
            <h3 className="text-base font-bold text-[#f5f5f5] tracking-wide">
              {dev.name}
            </h3>
            <p className="text-[10px] text-goldaccent/80 font-mono uppercase tracking-[0.2em] font-medium mt-0.5">
              System Architect
            </p>
          </div>
        </div>

        <div className="mt-4 border-t border-white/5 pt-4 text-[11px] text-white/50 space-y-2 font-mono">
          <div className="flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-goldaccent" />
            <span>{dev.qualification}</span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="w-3.5 h-3.5 text-goldaccent" />
            <span>{dev.college}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-goldaccent" />
            <span>Node: {dev.location}</span>
          </div>
        </div>
      </div>

      {/* 2. Custom Sub-navigation (Profile Tabs) with micro-motion feedback */}
      <div className="flex border border-white/10 rounded-lg p-1 bg-black/40 text-[10px] font-mono tracking-widest uppercase">
        {["profile", "skills", "blueprint"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveSubTab(tab as any)}
            className={`flex-1 py-1.5 rounded text-center transition-all ${
              activeSubTab === tab
                ? "bg-goldaccent/10 text-goldaccent font-semibold border border-goldaccent/20"
                : "text-white/40 hover:text-white border border-transparent"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* 3. Render dynamic interactive tab screens with gorgeous motions */}
      <div className="min-h-[220px]">
        {activeSubTab === "profile" && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            {/* Bio Card */}
            <div className="p-4 rounded-lg bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
              <p className="text-xs text-[#dcdcdc] leading-relaxed font-light">
                {dev.bio}
              </p>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-2.5">
              {statCards.map((st, i) => (
                <div key={i} className="bg-[#0b0b0b] border border-white/5 p-2.5 rounded text-center">
                  <span className="text-[8px] text-white/30 font-mono uppercase block tracking-wider">
                    {st.label}
                  </span>
                  <span className="text-xs font-mono font-medium text-white/90">
                    {st.val}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeSubTab === "skills" && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="space-y-3.5">
              {skillsList.map((sk, index) => {
                const Icon = sk.icon;
                return (
                  <div key={index} className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10px]">
                      <div className="flex items-center gap-2">
                        <div className={`p-1 rounded ${sk.color}`}>
                          <Icon className="w-3 h-3" />
                        </div>
                        <span className="text-white/80 font-medium font-sans">{sk.name}</span>
                      </div>
                      <span className="font-mono text-goldaccent">{sk.pct}%</span>
                    </div>

                    {/* Styled sliding bar */}
                    <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${sk.pct}%` }}
                        transition={{ duration: 1.2, delay: index * 0.1, ease: "easeOut" }}
                        className="h-full bg-goldaccent"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {activeSubTab === "blueprint" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 font-mono text-[11px]"
          >
            {/* LASER COLOR BUTTONS PRESET */}
            <div className="bg-white/5 border border-white/5 rounded-lg p-4 space-y-3">
              <span className="text-[10px] text-white/40 uppercase tracking-widest block">
                LASER EMISSION FREQUENCY
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "cyan", label: "Electric Cyan", color: "bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)] border-cyan-400 text-cyan-200" },
                  { id: "gold", label: "Solar Gold", color: "bg-amber-500 shadow-[0_0_10px_rgba(217,167,33,0.5)] border-amber-400 text-amber-200" },
                  { id: "coral", label: "Quantum Red", color: "bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)] border-rose-400 text-rose-200" }
                ].map((col) => (
                  <button
                    key={col.id}
                    onClick={() => onChangeLaserColor(col.id as any)}
                    className={`p-1.5 rounded text-[9px] border text-center transition-all cursor-pointer ${
                      laserColor === col.id
                        ? `${col.color} border-white/50 text-white font-bold opacity-100`
                        : "bg-stone-900/50 border-white/10 text-white/50 hover:bg-stone-900 opacity-60"
                    }`}
                  >
                    {col.label}
                  </button>
                ))}
              </div>
            </div>

            {/* DYNAMIC SHIELD CONTROLS */}
            <div className="flex flex-col gap-2 p-3 bg-black/40 border border-white/5 rounded-lg">
              <span className="text-[9px] text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 animate-pulse" />
                SECURITY SUB-GRID: SECURED
              </span>
              <p className="text-[10px] text-white/40 leading-normal font-sans">
                Interactive real-time communication channel is linked to Khwopa system terminal using standard local WebGL buffers.
              </p>
              <button
                onClick={() => onInteractWithCore && onInteractWithCore(15.0)}
                className="mt-2 w-full py-2 bg-goldaccent hover:bg-goldaccent-bright text-neutral-950 font-bold tracking-wider uppercase text-[10px] rounded transition-all cursor-pointer active:scale-95 shadow-[0_4px_12px_rgba(217,167,33,0.3)] hover:shadow-[0_4px_20px_rgba(217,167,33,0.5)]"
              >
                DEPLOY ENERGETIC PULSE
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
