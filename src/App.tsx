/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { 
  Compass, 
  MapPin, 
  Layers, 
  Calendar, 
  Ruler, 
  Eye, 
  Sliders, 
  Sun, 
  ChevronRight,
  Moon,
  Sunset,
  Volume2,
  VolumeX,
  Maximize2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ARCHITECTURES, MOOD_PRESETS, DEVELOPER_INFO } from "./data";
import { CameraPreset, LightingConfig, TimeOfDay } from "./types";
import ArchitecturalScene from "./components/ArchitecturalScene";
import DeveloperBadge from "./components/DeveloperBadge";
import NepalLogo from "./components/NepalLogo";

// Map dynamic times of day to pre-calculated lighting structures reflecting Elegant Dark
const GET_LIGHTING_PRESET = (mood: TimeOfDay, sunHeight: number): LightingConfig => {
  switch (mood) {
    case "sunrise":
      return {
        ambientIntensity: 0.35,
        ambientColor: "#6c412f", // dim warm bronze glow
        sunIntensity: 1.1,
        sunColor: "#f3c192", // warm yellow
        sunPosition: [-12, sunHeight, 4],
        pointLightStrength: 2.2,
        pointLightColor: "#ffaa66", // bright orange candle glow
        shadowsEnabled: true,
        fogColor: "#0b0806",
        fogDensity: 0.045
      };
    case "sunset":
      return {
        ambientIntensity: 0.3,
        ambientColor: "#582a1a", // sunset crimson
        sunIntensity: 1.5,
        sunColor: "#c0a080", // EXACT Gilded designer bronze from Elegant Dark template
        sunPosition: [12, sunHeight, -4],
        pointLightStrength: 2.5,
        pointLightColor: "#ff9955", // bright warm orange
        shadowsEnabled: true,
        fogColor: "#080605",
        fogDensity: 0.04
      };
    case "night":
      return {
        ambientIntensity: 0.14,
        ambientColor: "#171c35", // cool luxury midnight blue
        sunIntensity: 0.35,
        sunColor: "#cbd5e1", // silver moonlight
        sunPosition: [-6, sunHeight, -6],
        pointLightStrength: 4.0,
        pointLightColor: "#f59e0b", // shining butter lamps
        shadowsEnabled: true,
        fogColor: "#030304",
        fogDensity: 0.05
      };
    case "noon":
    default:
      return {
        ambientIntensity: 0.5,
        ambientColor: "#a1a1aa", // neutral daylight base
        sunIntensity: 1.8,
        sunColor: "#ffffff", // clean pure sun
        sunPosition: [3, sunHeight * 1.5, 5],
        pointLightStrength: 0.8,
        pointLightColor: "#fef08a",
        shadowsEnabled: true,
        fogColor: "#080808", // matching base Elegant Dark color
        fogDensity: 0.02
      };
  }
};

export default function App() {
  // Main Selection State
  const [selectedArch, setSelectedArch] = useState(ARCHITECTURES[0]);
  const [activeTab, setActiveTab] = useState<"history" | "facts" | "architecture">("history");
  
  // Interactive View Modes (Classic Explorer vs Futuristic Architect Portal)
  const [viewMode, setViewMode] = useState<"explorer" | "developer">("explorer");
  const [laserColor, setLaserColor] = useState<"cyan" | "gold" | "coral">("cyan");
  const [pulseTrigger, setPulseTrigger] = useState<number>(0);

  // Lighting and Time Preset variables
  const [mood, setMood] = useState<TimeOfDay>("sunset");
  const [sunAngleSlider, setSunAngleSlider] = useState<number>(3.5); // mapped directly to sunPosition Y coordinate
  const [customAmbIntensity, setCustomAmbIntensity] = useState<number | null>(null);
  const [customSunIntensity, setCustomSunIntensity] = useState<number | null>(null);
  const [customPointStrength, setCustomPointStrength] = useState<number | null>(null);

  // Camera preset path transitions
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("front");

  // Derive target lighting configurations reflecting presets + explicit adjustments
  const currentPresetBase = GET_LIGHTING_PRESET(mood, sunAngleSlider);
  const activeLightingConfig: LightingConfig = {
    ...currentPresetBase,
    ambientIntensity: customAmbIntensity !== null ? customAmbIntensity : currentPresetBase.ambientIntensity,
    sunIntensity: customSunIntensity !== null ? customSunIntensity : currentPresetBase.sunIntensity,
    pointLightStrength: customPointStrength !== null ? customPointStrength : currentPresetBase.pointLightStrength,
  };

  // Switch presets and reset adjustments for uniform preview
  const handleMoodSwitch = (newMood: TimeOfDay) => {
    setMood(newMood);
    setCustomAmbIntensity(null);
    setCustomSunIntensity(null);
    setCustomPointStrength(null);
    if (newMood === "noon") setSunAngleSlider(12.0);
    else if (newMood === "night") setSunAngleSlider(10.0);
    else setSunAngleSlider(3.5); // low sunset/sunrise angles
  };

  const handleStructureChange = (id: string) => {
    const arch = ARCHITECTURES.find(a => a.id === id);
    if (arch) {
      setSelectedArch(arch);
      setCameraPreset("front"); // reset pathing to default view on swap
      setViewMode("explorer"); // return focus back to the explorer
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-[#e5e5e5] flex flex-col font-sans select-none overflow-x-hidden">
      
      {/* 1. Header Banner - Matching Arkhitektonika format exactly */}
      <header className="flex flex-col sm:flex-row justify-between items-center px-8 py-6 border-b border-white/10 bg-[#080808]/90 backdrop-blur-md sticky top-0 z-40 gap-4">
        <div className="flex items-center gap-3.5 select-none hover:opacity-95 transition-opacity">
          {/* Custom vector Nepal logo combining Himalayas and Pagoda design */}
          <NepalLogo />
          <div className="flex flex-col">
            <h1 className="text-sm sm:text-base font-light tracking-[0.25em] uppercase text-white leading-none">
              Explore <span className="text-goldaccent font-medium">Nepal</span>
            </h1>
            <span className="text-[8px] tracking-[0.28em] text-white/30 uppercase font-mono mt-1.5 leading-none block">
              Digital Heritage Preservation
            </span>
          </div>
        </div>
        
        <nav className="flex flex-wrap justify-center gap-4 sm:gap-6 text-xs font-medium tracking-widest uppercase">
          {ARCHITECTURES.map((item) => (
            <button
              key={item.id}
              onClick={() => handleStructureChange(item.id)}
              className={`transition-colors py-1 border-b ${
                selectedArch.id === item.id
                  ? "text-goldaccent border-goldaccent font-semibold"
                  : "text-white/60 hover:text-white border-transparent"
              }`}
            >
              {item.name.replace(" Temple", "").replace(" Stupa", "")}
            </button>
          ))}
        </nav>
        
        <div className="flex items-center gap-1.5 border border-white/10 rounded-lg p-1 bg-neutral-950/40">
          <button
            onClick={() => {
              setViewMode("explorer");
              setCameraPreset("front");
            }}
            className={`px-3 py-1.5 text-[9px] tracking-widest font-mono uppercase rounded-md transition-all cursor-pointer ${
              viewMode === "explorer"
                ? "bg-goldaccent text-black font-semibold shadow-md"
                : "text-white/40 hover:text-white"
            }`}
          >
            🏛️ Explorer
          </button>
          <button
            onClick={() => {
              setViewMode("developer");
              setCameraPreset("front");
            }}
            className={`px-3 py-1.5 text-[9px] tracking-widest font-mono uppercase rounded-md transition-all cursor-pointer flex items-center gap-1 ${
              viewMode === "developer"
                ? "bg-goldaccent text-black font-semibold shadow-md"
                : "text-white/40 hover:text-white"
            }`}
          >
            👨‍💻 Architect <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0 inline-block" />
          </button>
        </div>
      </header>

      {/* 2. Main Content Grid - Split Layout following Elegant Dark */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Sidebar - Navigation info and Developer (5 cols on wide viewports) */}
        <aside className="lg:col-span-5 flex flex-col gap-8 order-2 lg:order-1 justify-between select-text min-h-[500px]">
          
          <AnimatePresence mode="wait">
            {viewMode === "explorer" ? (
              <motion.div
                key="explorer-panel"
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 15 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
                className="space-y-6 flex flex-col justify-between h-full"
              >
                <div className="space-y-6">
                  {/* Context Status */}
                  <div>
                    <div className="text-[10px] text-goldaccent tracking-[0.3em] uppercase mb-3 font-mono font-medium">
                      Current Focus
                    </div>
                    <h2 className="text-4xl font-serif italic mb-4 leading-tight text-white select-all">
                      {selectedArch.name}
                    </h2>
                    <p className="text-sm text-white/60 leading-relaxed font-light mb-6 select-all">
                      {selectedArch.description}
                    </p>
                  </div>

                  {/* Quick Details Table inside Sidebar */}
                  <div className="space-y-3.5 bg-black/40 p-4.5 rounded-lg border border-white/5">
                    <div className="flex justify-between border-b border-white/5 pb-2 text-xs font-sans">
                      <span className="text-white/40 font-mono">Location</span>
                      <span className="font-medium text-white/90">{selectedArch.location}</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-2 text-xs font-sans">
                      <span className="text-white/40 font-mono">Design Era</span>
                      <span className="font-medium text-white/95">{selectedArch.era}</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-2 text-xs font-sans">
                      <span className="text-white/40 font-mono">Structural Style</span>
                      <span className="font-semibold text-goldaccent">{selectedArch.style}</span>
                    </div>
                  </div>

                  {/* A. Landmark Explorer Picker Cards */}
                  <div className="bg-white/5 border border-white/10 p-5 rounded-lg space-y-4">
                    <span className="text-[10px] text-goldaccent tracking-[0.2em] uppercase font-mono font-medium block">
                      🏛️ Alternate Preserves
                    </span>
                    <div className="flex flex-col gap-2">
                      {ARCHITECTURES.map((item) => {
                        const isActive = selectedArch.id === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => handleStructureChange(item.id)}
                            className={`w-full text-left p-3.5 rounded border transition-all duration-300 relative overflow-hidden group cursor-pointer ${
                              isActive
                                ? "bg-black/40 border-goldaccent text-white"
                                : "bg-transparent border-white/5 hover:border-white/20 text-white/50 hover:text-white"
                            }`}
                          >
                            {isActive && (
                              <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-goldaccent" />
                            )}
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="text-xs font-semibold uppercase tracking-wider font-sans">{item.name}</div>
                                <div className="text-[10px] text-white/40 font-mono mt-0.5">{item.location}</div>
                              </div>
                              <ChevronRight className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* PHOTOGRAPH SHOT - Clean immersive landmark image framing */}
                  <div className="relative overflow-hidden rounded-xl border border-white/10 group bg-black/40 shadow-xl">
                    <div className="aspect-[16/10] overflow-hidden">
                      <img
                        src={selectedArch.imageUrl}
                        alt={selectedArch.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-black/15 to-transparent pointer-events-none" />
                    </div>
                    <div className="absolute bottom-3.5 left-4 right-4 flex justify-between items-end">
                      <div>
                        <span className="text-[10px] text-goldaccent tracking-[0.18em] uppercase font-mono bg-[#080808]/90 border border-white/5 px-2.5 py-1 rounded-sm">
                          {selectedArch.localName}
                        </span>
                      </div>
                      <span className="text-[9px] text-[#e5e5e5]/40 font-mono tracking-wider font-light">
                        © HERITAGE PRESERVE
                      </span>
                    </div>
                  </div>

                  {/* B. Tab Layout Container inside Sidebar for Deep Heritage Specs */}
                  <div className="border border-white/10 bg-white/5 rounded-lg overflow-hidden shrink-0">
                    <div className="flex border-b border-white/10 bg-black/20 text-[11px] font-mono tracking-wider font-semibold">
                      <button
                        onClick={() => setActiveTab("history")}
                        className={`flex-1 py-3 text-center border-b cursor-pointer ${
                          activeTab === "history"
                            ? "border-goldaccent text-goldaccent bg-[#0d0d0d]"
                            : "border-transparent text-white/50 hover:text-white/80"
                        }`}
                      >
                        Narrative
                      </button>
                      <button
                        onClick={() => setActiveTab("architecture")}
                        className={`flex-1 py-3 text-center border-b cursor-pointer ${
                          activeTab === "architecture"
                            ? "border-goldaccent text-goldaccent bg-[#0d0d0d]"
                            : "border-transparent text-white/50 hover:text-white/80"
                        }`}
                      >
                        Architecture
                      </button>
                      <button
                        onClick={() => setActiveTab("facts")}
                        className={`flex-1 py-3 text-center border-b cursor-pointer ${
                          activeTab === "facts"
                            ? "border-goldaccent text-goldaccent bg-[#0d0d0d]"
                            : "border-transparent text-white/50 hover:text-white/80"
                        }`}
                      >
                        Chronology
                      </button>
                    </div>

                    <div className="p-5 min-h-[180px]">
                      {activeTab === "history" && (
                        <div className="space-y-3.5">
                          <p className="text-xs text-white/70 leading-relaxed font-light">
                            {selectedArch.history}
                          </p>
                        </div>
                      )}

                      {activeTab === "architecture" && (
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-3 text-[11px] font-mono border-b border-white/5 pb-3">
                            <div>
                              <span className="text-white/30 block">HEIGHT</span>
                              <span className="text-white font-medium">{selectedArch.dimensions.height}</span>
                            </div>
                            <div>
                              <span className="text-white/30 block">TIERS / LEVELS</span>
                              <span className="text-white font-medium">{selectedArch.dimensions.floors}</span>
                            </div>
                          </div>
                          <p className="text-xs text-white/70 leading-relaxed font-light pt-1">
                            {selectedArch.architecturalStyle}
                          </p>
                          <div className="text-[11px] italic font-serif text-white/50 mt-1">
                            "{selectedArch.dimensions.significance}"
                          </div>
                        </div>
                      )}

                      {activeTab === "facts" && (
                        <ul className="space-y-2.5 font-sans">
                          {selectedArch.facts.map((fact, idx) => (
                            <li key={idx} className="text-xs text-white/75 flex gap-2.5 items-start">
                              <span className="text-goldaccent font-mono shrink-0">◇</span>
                              <span className="font-light">{fact}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>

                {/* Micro-invitation footer status line */}
                <div className="pt-6 border-t border-white/10 flex items-center justify-between text-xs font-mono mt-6">
                  <div className="flex items-center gap-2 text-white/50">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>System Architect: {DEVELOPER_INFO.name}</span>
                  </div>
                  <button
                    onClick={() => {
                      setViewMode("developer");
                      setCameraPreset("front");
                    }}
                    className="text-goldaccent hover:text-black transition-all cursor-pointer flex items-center gap-1.5 uppercase tracking-widest text-[10px] bg-goldaccent/5 hover:bg-goldaccent border border-goldaccent/20 hover:border-transparent px-3 py-1.5 rounded font-bold shadow-sm"
                  >
                    Open 3D Portal <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="developer-panel"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
                className="space-y-6 flex-1 flex flex-col justify-between h-full"
              >
                <div className="space-y-6">
                  {/* Scope Header */}
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-[10px] text-goldaccent tracking-[0.3em] uppercase mb-1.5 font-mono font-medium">
                        Architect Core Active
                      </div>
                      <h2 className="text-3xl font-serif italic text-white leading-tight">
                        Systems Portal
                      </h2>
                    </div>
                    <button
                      onClick={() => setViewMode("explorer")}
                      className="px-2.5 py-1.5 text-[9px] font-mono uppercase text-[#e5e5e5]/60 hover:text-white border border-white/10 hover:border-white/35 rounded-md bg-white/5 cursor-pointer hover:bg-white/10 transition-colors"
                    >
                      ← Explorer
                    </button>
                  </div>
                  <p className="text-xs text-white/50 leading-relaxed font-sans font-light">
                    An interactive computational workspace showcasing structural design mathematics, 3D WebGL meshes, and classical digital heritage assets.
                  </p>

                  <DeveloperBadge
                    laserColor={laserColor}
                    onChangeLaserColor={setLaserColor}
                    onInteractWithCore={() => setPulseTrigger(prev => prev + 1)}
                  />
                </div>

                <div className="pt-6 border-t border-white/10 flex items-center justify-between text-[9px] font-mono tracking-widest text-white/30 uppercase mt-6">
                  <span>© {new Date().getFullYear()} {DEVELOPER_INFO.name} • KHwopa IT</span>
                  <span>SYSTEM_MODE: DIRECT_WEBGL</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </aside>

        {/* RIGHT COLUMN: 3D Simulator area and lighting dashboards (7 cols) */}
        <section className="lg:col-span-7 flex flex-col gap-6 order-1 lg:order-2">
          
          {/* Large Simulation Viewport with radial glowing halos */}
          <div className="relative bg-gradient-to-br from-[#121212] to-[#050505] border border-white/10 rounded-2xl p-4 flex flex-col min-h-[480px] lg:h-[580px] overflow-hidden group">
            
            {/* Immersive perspective grid background from design */}
            <div className="absolute inset-0 opacity-20 pointer-events-none z-0">
              <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-goldaccent/10 rounded-full blur-[120px]" />
              <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-blue-500/5 rounded-full blur-[100px]" />
              <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)", backgroundSize: "44px 44px", transform: "perspective(1000px) rotateX(60deg) translateY(-80px)" }} />
            </div>

            {/* Central crosshair from design overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 opacity-30 select-none">
              <div className="w-56 h-56 border border-white/5 rounded-full flex items-center justify-center">
                <div className="w-28 h-28 border border-white/10 rounded-full flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-goldaccent rounded-full" />
                </div>
              </div>
              <div className="absolute top-1/2 w-4 h-[1px] bg-goldaccent/30 -translate-y-1/2 left-16" />
              <div className="absolute top-1/2 w-4 h-[1px] bg-goldaccent/30 -translate-y-1/2 right-16" />
              <div className="absolute left-1/2 h-4 w-[1px] bg-goldaccent/30 -translate-x-1/2 top-16" />
              <div className="absolute left-1/2 h-4 w-[1px] bg-goldaccent/30 -translate-x-1/2 bottom-16" />
            </div>

            {/* Floating diagnostic values in bottom right representing camera tracking */}
            <div className="absolute bottom-6 right-6 text-right pointer-events-none z-20 hidden md:block">
              <div className="text-[64px] font-bold text-white/5 tracking-tighter leading-none select-none">NP-0977</div>
              <div className="text-[10px] tracking-tight text-white/30 font-mono leading-relaxed select-none uppercase">
                COORD: {viewMode === "developer" ? "27.6714° N, 85.4281° E" : selectedArch.coordinates}<br/>
                RENDER_LATENCY: 12.8ms<br/>
                GPU_LOAD: 28% • LOD: High
              </div>
            </div>

            {/* ACTUAL Interactive 3D Canvas element layout */}
            <div className="flex-1 w-full rounded relative z-10 overflow-hidden bg-black/10">
              <ArchitecturalScene
                selectedId={viewMode === "developer" ? "developer" : selectedArch.id}
                lighting={activeLightingConfig}
                cameraPreset={cameraPreset}
                timeOfDay={mood}
                laserColor={laserColor}
                pulseTrigger={pulseTrigger}
              />
            </div>

            {/* Quick Camera Preset anchors */}
            <div className="mt-4 relative z-10 shrink-0 bg-black/60 backdrop-blur-md border border-white/10 p-4.5 rounded">
              <div className="text-[10px] uppercase tracking-widest text-white/40 mb-3 font-mono flex items-center gap-1.5">
                <Eye className="w-3 h-3 text-goldaccent" /> Real-time Camera Sweeps
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: "front", label: "Front Gate" },
                  { id: "detail", label: "Roof Detail" },
                  { id: "closeUp", label: "Spire Peak" },
                  { id: "top", label: "Top-Down Map" },
                  { id: "birdsEye", label: "Flyby View" },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setCameraPreset(item.id as CameraPreset)}
                    className={`flex-1 min-w-[90px] py-2 text-[11px] font-mono uppercase tracking-wider rounded transition-all duration-200 border ${
                      cameraPreset === item.id
                        ? "bg-goldaccent/10 border-goldaccent text-goldaccent font-semibold"
                        : "bg-white/5 border-white/5 text-white/50 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Interactive Lighting Laboratory Console containing Presets + Sliders */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6.5 space-y-6">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="text-xs font-semibold tracking-widest uppercase text-goldaccent font-mono flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5" /> Interactive Lighting Dashboard
              </h3>
              <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              
              {/* Presets segment with blurred color previews matching the guidelines of Elegant Dark */}
              <div className="space-y-3.5">
                <span className="text-[10px] uppercase tracking-widest text-[#e5e5e5]/40 block font-mono">
                  Atmospheric Mode
                </span>
                
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: "sunrise", label: "Soft Dawn", color: "bg-[#f4a460]" },
                    { id: "noon", label: "Noon Blue", color: "bg-[#7ec0ee]" },
                    { id: "sunset", label: "Golden Hour", color: "bg-[#ffcc33]" },
                    { id: "night", label: "Moonlight", color: "bg-[#1e2a4a]" },
                  ].map((item) => {
                    const isSelected = mood === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleMoodSwitch(item.id as TimeOfDay)}
                        className={`flex flex-col items-center gap-2 p-3.5 rounded border transition-all ${
                          isSelected
                            ? "border-goldaccent bg-goldaccent/10 text-goldaccent font-bold"
                            : "border-white/5 bg-white/5 text-white/40 hover:text-white/80"
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-full ${item.color} blur-[2px]`} />
                        <span className="text-[10px] uppercase font-bold tracking-wider">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Multi Strength Parameters Sliders */}
              <div className="space-y-4 font-mono">
                <span className="text-[10px] uppercase tracking-widest text-white/40 block">
                  Fine Tuning Controls
                </span>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-white/60">
                    <span>SOLAR LUX</span>
                    <span className="text-goldaccent">{activeLightingConfig.sunIntensity.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="2.5"
                    step="0.05"
                    value={activeLightingConfig.sunIntensity}
                    onChange={(e) => setCustomSunIntensity(parseFloat(e.target.value))}
                    className="w-full accent-goldaccent h-[2px] bg-white/10 rounded cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-white/60">
                    <span>AMBIENT LUX</span>
                    <span className="text-goldaccent">{activeLightingConfig.ambientIntensity.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="1.2"
                    step="0.05"
                    value={activeLightingConfig.ambientIntensity}
                    onChange={(e) => setCustomAmbIntensity(parseFloat(e.target.value))}
                    className="w-full accent-goldaccent h-[2px] bg-white/10 rounded cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-white/60">
                    <span>LAMP GLOW</span>
                    <span className="text-goldaccent">{activeLightingConfig.pointLightStrength.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="4.5"
                    step="0.1"
                    value={activeLightingConfig.pointLightStrength}
                    onChange={(e) => setCustomPointStrength(parseFloat(e.target.value))}
                    className="w-full accent-goldaccent h-[2px] bg-white/10 rounded cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-white/60">
                    <span>SOLAR ANGLE</span>
                    <span className="text-goldaccent">{sunAngleSlider.toFixed(1)}m</span>
                  </div>
                  <input
                    type="range"
                    min="1.0"
                    max="15.0"
                    step="0.5"
                    value={sunAngleSlider}
                    onChange={(e) => setSunAngleSlider(parseFloat(e.target.value))}
                    className="w-full accent-goldaccent h-[2px] bg-white/10 rounded cursor-pointer"
                  />
                </div>
              </div>

            </div>
          </div>

        </section>

      </main>

      {/* 3. Bottom Status Bar - Replicating Design HTML exactly */}
      <footer className="h-12 bg-black border-t border-white/10 px-8 flex justify-between items-center text-[10px] tracking-widest uppercase font-medium mt-12">
        <div className="flex gap-6 items-center">
          <span className="text-goldaccent">Active Node: Main_Temple_Structural</span>
          <span className="text-white/20">|</span>
          <span className="hidden sm:inline">Materials: Clay Brick, Cedar Wood, Slate Stone</span>
        </div>
        <div className="flex gap-6 items-center text-white/40">
          <span className="animate-pulse">● Tracking Movement</span>
          <span className="hidden md:inline">V-Sync: ON</span>
          <span className="hidden xs:inline">By Ravi • Khwopa Engineering College</span>
        </div>
      </footer>
    </div>
  );
}
