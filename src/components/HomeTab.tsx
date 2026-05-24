/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Bell,
  Thermometer,
  Wind,
  Droplets,
  Zap,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  RefreshCw,
  Gauge,
  User
} from "lucide-react";
import fridgeReferenceImage from "../assets/home-fridge-reference.png";
import fanStatusIcon from "../assets/icons/fan-status.svg";
import shelfTopImage from "../assets/shelves/shelf-top.png";
import shelfFruitImage from "../assets/shelves/shelf-fruit.png";
import shelfMeatImage from "../assets/shelves/shelf-meat.png";
import shelfCrisperImage from "../assets/shelves/shelf-crisper.png";
import { AppSettings } from "../types";

interface RiskItemSummary {
  id: string;
  name: string;
  riskStatus: "risk" | "warning" | "safe";
}

interface HomeTabProps {
  onTriggerNotification: (msg: string) => void;
  settings: AppSettings;
  riskItems: RiskItemSummary[];
  onOpenRiskCenter: () => void;
  key?: React.Key;
}

type DetailKind = "none" | "co2" | "humidity" | "temp";
type ShelfView = "top" | "fruit" | "meat" | "crisper";

export default function HomeTab({ onTriggerNotification, settings, riskItems, onOpenRiskCenter }: HomeTabProps) {
  const [detailView, setDetailView] = useState<DetailKind>("none");
  const [isBoosting, setIsBoosting] = useState(false);
  const [isCleaning, setIsCleaning] = useState(false);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [doorAlertActive, setDoorAlertActive] = useState(true);
  const [cameraPreviewError, setCameraPreviewError] = useState(false);
  const [activeShelfView, setActiveShelfView] = useState<ShelfView | null>(null);

  // Quick Action triggers
  const triggerFreshnessBoost = () => {
    setIsBoosting(true);
    onTriggerNotification("❄️ Freshness Boost activated! Cooling elements maximized.");
    setTimeout(() => setIsBoosting(false), 3000);
  };

  const triggerDeepClean = () => {
    setIsCleaning(true);
    onTriggerNotification("✨ Deodorization & Deep Clean cycle initiated.");
    setTimeout(() => setIsCleaning(false), 3500);
  };

  const triggerCalibrate = () => {
    if (!settings.cameraActive) {
      onTriggerNotification("Camera is off in Privacy Mode. Enable it in Settings first.");
      return;
    }
    setIsCalibrating(true);
    onTriggerNotification("🔄 Calibrating internal thermal and visual sensors...");
    setTimeout(() => setIsCalibrating(false), 3000);
  };

  const dismissDoorAlert = () => {
    setDoorAlertActive(false);
    onTriggerNotification("Door alert dismissed.");
  };

  const shelfViewConfig: Record<ShelfView, { label: string; image: string; tipTitle: string; tipBody: string }> = {
    top: {
      label: "Top Shelf",
      image: shelfTopImage,
      tipTitle: "Check dairy spacing",
      tipBody: "Keep milk and eggs with airflow gaps to maintain stable cooling."
    },
    fruit: {
      label: "Fruit Shelf",
      image: shelfFruitImage,
      tipTitle: "Separate high-moisture fruit",
      tipBody: "Keep berries and cut fruit in sealed boxes to lower spoilage risk."
    },
    meat: {
      label: "Protein Shelf",
      image: shelfMeatImage,
      tipTitle: "Contain raw proteins",
      tipBody: "Use leak-proof trays and put short-expiry meats at the front."
    },
    crisper: {
      label: "Crisper Drawers",
      image: shelfCrisperImage,
      tipTitle: "Balance drawer humidity",
      tipBody: "Leafy greens prefer higher humidity while onions prefer drier space."
    }
  };

  const detailOrder: DetailKind[] = ["co2", "humidity", "temp"];
  const activeDetailIndex = detailOrder.findIndex((kind) => kind === detailView);

  const switchDetailByOffset = (offset: number) => {
    if (activeDetailIndex < 0) return;
    const nextIndex = activeDetailIndex + offset;
    if (nextIndex < 0 || nextIndex >= detailOrder.length) return;
    setDetailView(detailOrder[nextIndex]);
  };

  const handleDetailSwipe = (offsetX: number) => {
    if (offsetX < -60) {
      switchDetailByOffset(1);
      return;
    }
    if (offsetX > 60) {
      switchDetailByOffset(-1);
    }
  };

  // Rendering Detail Sub-pages
  if (detailView !== "none") {
    return (
      <motion.div
        initial={{ opacity: 0, x: 25 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -25 }}
        className="h-full flex flex-col justify-between relative bg-[#FAF7F2]"
      >
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <div className="absolute top-[170px] -left-8 w-34 h-56 bg-[#DCE4ED] rounded-[30px] border border-white/50" />
          <div className="absolute top-[176px] -right-8 w-34 h-56 bg-[#E4DBEF] rounded-[30px] border border-white/50" />
        </div>

        <div className="p-4 text-left relative z-10">
          {/* Header */}
          <div className="flex flex-col text-left mb-3">
            <button
              onClick={() => setDetailView("none")}
              className="w-9 h-9 rounded-xl bg-[#0B486B] hover:bg-[#07324B] text-white flex items-center justify-center cursor-pointer transition-all mb-3 mt-1 shadow-sm"
            >
              <ChevronLeft size={20} strokeWidth={2.5} />
            </button>

            <h2 className="sg-h2 text-4xl font-display font-black text-slate-900 leading-tight">
              Air & Freshness
            </h2>
            <span className="text-sm font-sans font-semibold text-slate-700 mt-0.5">
              Current Air Status
            </span>
          </div>

          <motion.div
            key={detailView}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={(_, info) => handleDetailSwipe(info.offset.x)}
            initial={{ opacity: 0.95, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
          >
          {detailView === "co2" && (
            <div className="max-w-[300px] mx-auto">
              {/* Chart Card */}
              <div className="bg-white border border-gray-100 p-6 rounded-[30px] shadow-md text-center mb-5 relative overflow-hidden">
                
                {/* Custom CO2 Icon Header */}
                <div className="flex items-center justify-center gap-2 mb-5 text-slate-700">
                  <svg className="w-6 h-6 text-[#FB923C]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12.8 18H3" />
                    <path d="M13.2 6H5" />
                    <path d="M18 10H3" />
                    <path d="M18 10c1 0 2 1 2 2s-1 2-2 2" />
                    <path d="M12.8 18c1 0 2-1 2-2s-1-2-2-2" />
                    <path d="M13.2 6c1 0 2-1 2-2s-1-2-2-2" />
                  </svg>
                  <span className="text-[16px] font-sans font-black text-slate-800">CO₂ Level</span>
                </div>

                {/* Styled CSS Wave-form illustration precisely matching image */}
                <div className="mt-1 h-32 w-full relative">
                  <svg className="w-full h-full" viewBox="0 0 200 80" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="co2Grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FB923C" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#FB923C" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 10 50 C 30 50, 45 10, 60 10 C 75 10, 85 35, 105 35 C 125 35, 145 20, 160 20 C 175 20, 185 35, 195 35 L 195 80 L 10 80 Z"
                      fill="url(#co2Grad)"
                    />
                    <path
                      d="M 10 50 C 30 50, 45 10, 60 10 C 75 10, 85 35, 105 35 C 125 35, 145 20, 160 20 C 175 20, 185 35, 195 35"
                      fill="none"
                      stroke="#F3913F"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <div className="flex flex-col items-center mt-5">
                  <div className="flex items-baseline">
                    <span className="text-6xl font-display font-black text-slate-900 leading-none">
                      420
                    </span>
                    <span className="text-[20px] text-gray-400 font-sans font-black ml-2">ppm</span>
                  </div>
                  <div className="w-40 h-[2px] bg-slate-900/10 mt-2 mb-3" />
                  <span className="bg-[#FF9D42] text-slate-900 font-sans font-black rounded-full shadow-xs tracking-wider uppercase text-[14px] px-7 py-1.5">
                    Excellent
                  </span>
                </div>
              </div>
            </div>
          )}

          {detailView === "humidity" && (
            <div className="max-w-[300px] mx-auto">
              {/* Chart Card */}
              <div className="bg-white border border-gray-100 p-6 rounded-[30px] shadow-md text-center mb-5 relative overflow-hidden">
                
                {/* Custom Humidity Icon Header */}
                <div className="flex items-center justify-center gap-1.5 mb-5 text-slate-700">
                  <svg className="w-6 h-6 text-pink-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22a7 7 0 0 0 7-7c0-4.3-7-11-7-11S5 10.7 5 15a7 7 0 0 0 7 7z" />
                  </svg>
                  <span className="text-[16px] font-sans font-black text-slate-800">Humidity</span>
                </div>

                {/* Styled Humidity Wave precisely matching image */}
                <div className="mt-1 h-32 w-full relative">
                  <svg className="w-full h-full" viewBox="0 0 200 80" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="humGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#EC4899" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#EC4899" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 10 65 C 20 65, 30 15, 45 15 C 60 15, 75 55, 95 55 C 115 55, 135 30, 150 30 C 165 30, 175 55, 190 55 L 190 80 L 10 80 Z"
                      fill="url(#humGrad)"
                    />
                    <path
                      d="M 10 65 C 20 65, 30 15, 45 15 C 60 15, 75 55, 95 55 C 115 55, 135 30, 150 30 C 165 30, 175 55, 190 55"
                      fill="none"
                      stroke="#EC4899"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <div className="flex flex-col items-center mt-5">
                  <div className="flex items-baseline">
                    <span className="text-6xl font-display font-black text-slate-900 leading-none">
                      {settings.humidityRatio}
                    </span>
                    <span className="text-[20px] text-gray-400 font-sans font-black ml-1">%</span>
                  </div>
                  <div className="w-40 h-[2px] bg-slate-900/10 mt-2 mb-3" />
                  <span className="bg-[#E63E97] text-white font-sans font-black rounded-full shadow-xs tracking-wider uppercase text-[14px] px-7 py-1.5">
                    Optimal
                  </span>
                </div>
              </div>
            </div>
          )}

          {detailView === "temp" && (
            <div className="max-w-[300px] mx-auto">
              {/* Chart Card */}
              <div className="bg-white border border-gray-100 p-6 rounded-[30px] shadow-md text-center mb-5 relative overflow-hidden">
                
                {/* Custom Temp Icon Header */}
                <div className="flex items-center justify-center gap-1.5 mb-5 text-slate-700">
                  <svg className="w-6 h-6 text-sky-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
                  </svg>
                  <span className="text-[16px] font-sans font-black text-slate-800">Temp</span>
                </div>

                {/* Temperature Dotted Line with beautiful vertices precisely matching image */}
                <div className="mt-1 h-32 w-full flex items-center justify-center relative">
                  <svg className="w-full h-14" viewBox="0 0 200 40" preserveAspectRatio="none">
                    <path
                      d="M 10 20 C 25 18, 35 22, 50 20 C 65 18, 75 22, 90 20 C 105 18, 115 22, 130 20 C 145 18, 155 22, 170 20 C 185 18, 190 20, 195 20"
                      fill="none"
                      stroke="#0284C7"
                      strokeWidth="2.8"
                      strokeDasharray="4 4"
                      strokeLinecap="round"
                    />
                    <circle cx="10" cy="20" r="3" fill="#0284C7" />
                    <circle cx="50" cy="20" r="3" fill="#0284C7" />
                    <circle cx="90" cy="20" r="3" fill="#0284C7" />
                    <circle cx="130" cy="20" r="3" fill="#0284C7" />
                    <circle cx="170" cy="20" r="3" fill="#0284C7" />
                  </svg>
                </div>

                <div className="flex flex-col items-center mt-5">
                  <div className="flex items-baseline">
                    <span className="text-6xl font-display font-black text-slate-900 leading-none">
                      4.0
                    </span>
                    <span className="text-[20px] text-gray-400 font-sans font-black ml-1">°C</span>
                  </div>
                  <div className="w-40 h-[2px] bg-slate-900/10 mt-2 mb-3" />
                  <span className="bg-[#0284C7] text-white font-sans font-black rounded-full shadow-xs tracking-wider uppercase text-[14px] px-7 py-1.5">
                    Stable
                  </span>
                </div>
              </div>
            </div>
          )}
          </motion.div>

          <div className="flex items-center justify-center gap-2 mb-4">
            {detailOrder.map((kind, index) => (
              <button
                key={kind}
                onClick={() => setDetailView(kind)}
                aria-label={`Switch to ${kind} detail`}
                className={`h-1.5 rounded-full transition-all ${
                  index === activeDetailIndex ? "w-6 bg-slate-900/75" : "w-2 bg-slate-300"
                }`}
              />
            ))}
          </div>

          {/* Strategy Section precisely matching design */}
          <div className="text-left mt-1">
            <h3 className="sg-h3 text-xl font-display font-black text-slate-950 mb-2.5 block">
              Automatic Strategy
            </h3>
            
            {/* Super polished black bordered strategy box */}
            <div className="bg-white border-[2px] border-slate-900 p-3 rounded-[22px] shadow-sm">
              <div className="flex items-start gap-3">
                {/* Propeller design precisely matching mockup */}
                <div className="w-11 h-11 rounded-full bg-[#FF9D42] border-[1.5px] border-slate-900 flex items-center justify-center shrink-0 shadow-xs">
                  <img src={fanStatusIcon} alt="Fan status" className="w-7 h-7 object-contain" />
                </div>
                <div>
                  <h4 className="sg-h4 text-base font-sans font-black text-slate-900 leading-none">
                    Smart Circulation
                  </h4>
                  <p className="text-sm text-gray-600 font-sans font-medium leading-relaxed mt-1">
                    Keeping airflow gentle to match your humidity target ({settings.humidityRatio}%).
                  </p>
                </div>
              </div>

              {/* Info Strip */}
              <div className="bg-[#DCEBFB] border border-[#C5DCFF] p-1.5 rounded-2xl flex gap-1.5 mt-2.5 text-left items-start">
                <div className="w-4 h-4 rounded-full bg-[#1E5EFC] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-[10px] font-mono font-bold">i</span>
                </div>
                <p className="text-xs text-[#2F5AA9] font-sans font-semibold leading-snug">
                  Why? You have a lot of leafy greens on the bottom shelf.
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex-1 flex flex-col justify-between"
    >
      <div className="text-left">
        {/* Header Title precisely matching layout of image 2 */}
        <div className="flex items-center justify-between px-5 pt-5 mb-2">
          <div>
            <span className="text-xs text-slate-500 font-sans font-black tracking-wide">
              Good Morning
            </span>
            <h2 className="sg-h2 text-4xl font-display font-black text-[#111111] leading-none mt-1">
              My Fridge
            </h2>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#1A1D24] flex items-center justify-center text-white shadow-sm border border-slate-700">
            <User size={18} />
          </div>
        </div>

        {/* Live monitoring view wrapper (Dark Camera Container) matching image 2 */}
        <div className="mx-4 mt-1 bg-[#121723] rounded-[32px] overflow-hidden relative border border-slate-800 shadow-2xl p-3 flex flex-col gap-3 h-[470px]">
          {/* Blue message badge at top inside monitoring container */}
          <div className="py-2 px-3 border border-[#BCE3FF] bg-[#E4F4FF] rounded-[18px] flex items-center gap-2.5 shadow-xs transition-all">
            <div className="w-5.5 h-5.5 rounded-full bg-[#1E90FF]/15 text-[#1E90FF] flex items-center justify-center shrink-0">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <span className="text-[10px] text-[#1D5E9B] font-sans font-black leading-snug">
              Check the date. Stay well and eat fresh.
            </span>
          </div>

          {/* Live Camera/Monitoring Screen in center of the dark box */}
          <div className="flex-1 ready-monitor-camera flex flex-col justify-center items-center relative bg-black/45 rounded-2xl border border-slate-800/80 overflow-hidden">
            {/* Underneath image matching live food camera feed inside fridge */}
            {!cameraPreviewError ? (
              <img
                src={fridgeReferenceImage}
                alt="Inside Fridge Live Camera Feed"
                className="absolute inset-0 w-full h-full object-cover opacity-90 pointer-events-none"
                onError={() => setCameraPreviewError(true)}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-center px-4">
                <p className="text-xs font-semibold text-slate-200 bg-black/40 border border-white/15 px-3 py-2 rounded-xl">
                  Live preview unavailable. Check camera source in Settings.
                </p>
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/20" />

            <div className="absolute right-2 top-2 z-20 flex flex-col gap-1.5">
              {(["top", "fruit", "meat", "crisper"] as ShelfView[]).map((shelf) => (
                <button
                  key={shelf}
                  onClick={() => {
                    setActiveShelfView(shelf);
                    onTriggerNotification(`Opened ${shelfViewConfig[shelf].label} detail.`);
                  }}
                  className="px-2.5 py-1 rounded-full bg-white/90 text-[10px] font-bold text-slate-700 border border-slate-200 hover:bg-white"
                >
                  {shelfViewConfig[shelf].label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <AnimatePresence>
          {activeShelfView && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/35 backdrop-blur-[1px] z-[55] flex items-end"
              onClick={() => setActiveShelfView(null)}
            >
              <motion.div
                initial={{ y: 40 }}
                animate={{ y: 0 }}
                exit={{ y: 40 }}
                className="w-full bg-[#F8F7F4] rounded-t-[28px] p-4 pb-6"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="sg-h4">{shelfViewConfig[activeShelfView].label}</h4>
                  <button
                    onClick={() => setActiveShelfView(null)}
                    className="text-xs font-bold text-slate-500"
                  >
                    Close
                  </button>
                </div>
                <div className="rounded-2xl overflow-hidden border border-gray-200 bg-white">
                  <img
                    src={shelfViewConfig[activeShelfView].image}
                    alt={`${shelfViewConfig[activeShelfView].label} local preview`}
                    className="w-full h-44 object-cover"
                  />
                </div>
                <div className="mt-3 bg-white border border-gray-200 rounded-2xl p-3">
                  <p className="text-sm font-black text-slate-900">{shelfViewConfig[activeShelfView].tipTitle}</p>
                  <p className="text-xs text-slate-600 mt-1">{shelfViewConfig[activeShelfView].tipBody}</p>
                </div>
                <div className="mt-2 bg-[#FFF1DD] border border-[#F3D5AA] rounded-2xl p-3">
                  <p className="text-xs font-bold text-[#9A5C15]">Action Suggestion</p>
                  <p className="text-xs text-[#9A5C15] mt-1">Tap related food cards below to confirm status, edit expiry, or mark handled.</p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sliding Sheet Layout (White curves sitting on top of the live monitoring display) */}
        <div className="bg-[#FAF8F5] rounded-t-[38px] px-5 pt-5 pb-24 shadow-[-2px_-10px_20px_rgba(0,0,0,0.06)] relative z-20 -mt-16 border-t border-gray-100">
          
          {/* Air Score Group Header */}
          <motion.div
            whileHover={{ x: 3 }}
            onClick={() => {
              setDetailView("co2");
            }}
            className="flex items-center justify-between cursor-pointer mb-1 text-left group"
          >
            <h3 className="sg-h3 text-4xl font-display font-black text-slate-900 tracking-tight group-hover:text-[#F3913F] transition-colors">
              Air Score
            </h3>
            <ChevronRight size={22} className="text-slate-400 group-hover:text-[#F3913F] transition-colors" />
          </motion.div>
          <p className="text-[12px] text-slate-500 mb-3 font-semibold">Updated 5m ago</p>

          {/* Premium Air Score Widget from Image 2 */}
          <motion.div 
            whileHover={{ scale: 1.015, translateY: -1 }}
            whileTap={{ scale: 0.985 }}
            onClick={() => {
              setDetailView("co2");
            }}
            className="bg-white border rounded-[24px] mb-5 flex items-center gap-4 cursor-pointer hover:border-[#22C55E]/30 transition-all select-none shadow-xs text-left p-4 border-gray-100"
          >
            {/* Radial progress donut gauge */}
            <div className="rounded-full border-[7px] border-[#22C55E] flex flex-col items-center justify-center bg-[#F4FBF7] shrink-0 font-display transition-transform w-[78px] h-[78px]">
              <span className="font-black text-slate-800 leading-none mt-1 text-[30px]">94</span>
              <span className="font-sans font-black text-[#22C55E] uppercase tracking-wider mt-0.5 text-[9px]">GOOD</span>
            </div>

            {/* Right side info slider bar precisely layout matching Image 2 */}
            <div className="flex-1 text-left">
              <div className="flex items-center justify-between font-sans font-medium pb-1.5">
                <span className="text-slate-400 font-bold">Quality</span>
                <span className="font-extrabold text-[#22C55E]">Excellent</span>
              </div>

              {/* Progress track */}
              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden mb-1.5">
                <div className="h-full bg-[#22C55E] rounded-full w-[94%]" />
              </div>

              <p className="text-sm text-gray-400 font-sans font-medium">
                Bacteria growth is unlikely • Updated 5m ago
              </p>
            </div>
          </motion.div>

          {/* Circular Parameters Grid (Quick views) */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <motion.div
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setDetailView("co2");
              }}
              className="bg-white border rounded-2xl text-left cursor-pointer hover:border-orange-200 hover:shadow-xs transition-all flex items-center justify-between p-3.5 border-gray-100"
            >
              <div>
                <span className="font-mono text-gray-400 block mb-1 font-bold text-[11px]">
                  CO₂ Level
                </span>
                <span className="font-display font-black text-slate-800 text-[17px]">
                  Low
                </span>
              </div>
              <Wind size={24} className="text-orange-400 mr-1" />
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setDetailView("co2");
              }}
              className="bg-white border rounded-2xl text-left cursor-pointer hover:border-yellow-250 hover:shadow-xs transition-all flex items-center justify-between p-3.5 border-gray-100"
            >
              <div>
                <span className="font-mono text-gray-400 block mb-1 font-bold text-[11px]">
                  VOC Gas
                </span>
                <span className="font-display font-black text-slate-800 text-[17px]">
                  Clean
                </span>
              </div>
              <Zap size={24} className="text-yellow-400 mr-1" />
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setDetailView("humidity");
              }}
              className="bg-white border rounded-2xl text-left cursor-pointer hover:border-pink-250 hover:shadow-xs transition-all flex items-center justify-between p-3.5 border-gray-100"
            >
              <div>
                <span className="font-mono text-gray-400 block mb-1 font-bold text-[11px]">
                  Humidity
                </span>
                <span className="font-display font-black text-slate-800 text-[17px]">
                  {settings.humidityRatio}% Opt
                </span>
              </div>
              <Droplets size={24} className="text-pink-400 mr-1" />
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setDetailView("temp");
              }}
              className="bg-white border rounded-2xl text-left cursor-pointer hover:border-sky-250 hover:shadow-xs transition-all flex items-center justify-between p-3.5 border-gray-100"
            >
              <div>
                <span className="font-mono text-gray-400 block mb-1 font-bold text-[11px]">
                  Temp
                </span>
                <span className="font-display font-black text-slate-800 text-[17px]">
                  4.0 °C
                </span>
              </div>
              <Thermometer size={24} className="text-sky-400 mr-1" />
            </motion.div>
          </div>

          {/* Alerts / Attention needed precisely matching layout */}
          <div className="mb-5 bg-[#F4D7B8] rounded-[30px] p-3.5">
            <div className="flex items-center gap-1.5 mb-2.5">
              <span className="font-display font-black text-slate-900 text-[22px]">
                Attention Needed
              </span>
            </div>
            <span className="text-[13px] text-slate-600 mb-3 block">
                {doorAlertActive ? "2 alerts" : "1 alert"}
            </span>
 
            <div className="space-y-2">
              {doorAlertActive && (
                <div 
                  className="bg-white rounded-2xl flex items-start gap-3 cursor-pointer transition-colors p-3"
                >
                  <span className="w-1.5 self-stretch rounded-full bg-[#FF7D86]" />
                  <div className="flex-1 text-left">
                    <h5 className="font-sans font-black text-slate-900 flex justify-between items-center text-[16px]">
                      <span>Air Circulation</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          dismissDoorAlert();
                        }}
                        className="text-slate-400 hover:text-slate-600 font-bold cursor-pointer text-[13px]"
                      >
                        Dismiss
                      </button>
                    </h5>
                    <p className="mt-1 text-[12px] text-gray-600 font-sans">
                      Door was left open for 2 mins.
                    </p>
                  </div>
                </div>
              )}
 
              <div 
                className="bg-white rounded-2xl flex items-start gap-3 cursor-pointer transition-colors p-3"
              >
                <span className="w-1.5 self-stretch rounded-full bg-[#FF7D86]" />
                <div className="flex-1 text-left">
                  <h5 className="font-sans font-black text-slate-900 text-[16px]">
                    Spoilage Risk
                  </h5>
                  <p className="mt-1 text-[12px] text-gray-600 font-sans">
                    Check strawberries (Bottom Shelf).
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Aggregated Risk Center */}
          <div className="mb-5 bg-[#FFEFD8] border border-[#F3D7B2] rounded-[26px] p-3.5">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <h4 className="sg-h4 text-slate-900">Risk Center</h4>
                <p className="text-xs text-slate-600 mt-1">
                  {riskItems.length > 0
                    ? `${riskItems.length} item(s) need attention`
                    : "All tracked items look stable right now"}
                </p>
              </div>
              <button
                onClick={onOpenRiskCenter}
                className="text-xs font-bold text-[#B96B2E] hover:text-[#9f5820]"
                aria-label="Open risk center in Fridge View"
              >
                Open
              </button>
            </div>
            {riskItems.length > 0 ? (
              <div className="space-y-2">
                {riskItems.slice(0, 3).map((item) => (
                  <div key={item.id} className="bg-white rounded-xl border border-[#F2E4D2] px-3 py-2 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-800">{item.name}</span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        item.riskStatus === "risk"
                          ? "bg-rose-100 text-rose-600"
                          : "bg-amber-100 text-amber-600"
                      }`}
                    >
                      {item.riskStatus === "risk" ? "Risk" : "Warning"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-[#F2E4D2] px-3 py-2">
                <p className="text-sm text-emerald-700 font-semibold">No active risk items.</p>
              </div>
            )}
          </div>
 
          {/* Quick actions panel */}
          <div className="relative bg-[#F8E8D4] rounded-[34px] p-3.5 overflow-hidden">
            <div className="absolute -right-12 -bottom-10 w-52 h-52 rounded-full bg-[#F1D8BC]" />
            <h3 className="sg-h3 font-display font-black text-slate-900 mb-2 text-left">
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-2.5 relative z-10">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onTriggerNotification("Action started.")}
                className="rounded-2xl bg-[#F59D4D] text-white font-bold text-base flex items-center justify-center min-h-[84px]"
              >
                Action start...
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  triggerFreshnessBoost();
                }}
                disabled={isBoosting}
                className={`rounded-2xl flex flex-col items-center justify-center font-sans font-bold text-xs cursor-pointer border transition-all ${
                  isBoosting
                    ? "bg-sky-50 border-sky-100 text-sky-500"
                    : "bg-white border-gray-100 hover:border-gray-200 text-slate-800"
                } p-3 min-h-[84px]`}
              >
                <div className="w-12 h-12 rounded-full bg-[#DCEFF8] flex items-center justify-center mb-2">
                  <Sparkles size={24} className={`${isBoosting ? "animate-pulse text-sky-500" : "text-sky-500"}`} />
                </div>
                <span>Freshness Boost</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  triggerDeepClean();
                }}
                disabled={isCleaning}
                className={`rounded-2xl flex flex-col items-center justify-center font-sans font-bold text-xs cursor-pointer border transition-all ${
                  isCleaning
                    ? "bg-[#FFEEDA] border-orange-200 text-orange-500"
                    : "bg-white border-gray-100 hover:border-gray-200 text-slate-700"
                } p-3 min-h-[84px]`}
              >
                <div className="w-12 h-12 rounded-full bg-[#F6EEB8] flex items-center justify-center mb-2">
                  <RefreshCw size={20} className={`${isCleaning ? "animate-spin" : ""} text-yellow-500`} />
                </div>
                <span>{isCleaning ? "Deep Cleaning..." : "Deep Clean"}</span>
              </motion.button>
 
              <motion.button
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  triggerCalibrate();
                }}
                disabled={isCalibrating}
                className={`rounded-2xl flex flex-col items-center justify-center font-sans font-bold text-xs cursor-pointer border transition-all ${
                  isCalibrating
                    ? "bg-amber-50 border-amber-100 text-amber-500"
                    : "bg-white border-gray-100 hover:border-gray-200 text-slate-700"
                } p-3 min-h-[84px]`}
              >
                <div className="w-12 h-12 rounded-full bg-[#DFF4E7] flex items-center justify-center mb-2">
                  <Gauge size={20} className={`${isCalibrating ? "animate-spin" : ""} text-emerald-500`} />
                </div>
                <span>{"Calibrate Camera"}</span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
