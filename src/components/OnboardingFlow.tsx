/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronLeft,
  ShieldCheck,
  Camera,
  Bell,
  Smartphone,
  MessageSquare,
  Carrot,
  Beef,
  Milk,
  Soup,
  Check,
  RotateCw,
  RefreshCw,
  CameraOff
} from "lucide-react";
import { OnboardingData } from "../types";

interface OnboardingFlowProps {
  onComplete: (data: OnboardingData) => void;
  initialStep?: string;
  key?: React.Key;
}

export type ScreenState =
  | "splash"
  | "welcome"
  | "step1_connect"
  | "step1_scanning"
  | "step2_found"
  | "step3_household"
  | "step4_camera_inactive"
  | "step4_camera_active"
  | "step5_alerts";

export default function OnboardingFlow({ onComplete, initialStep }: OnboardingFlowProps) {
  const [currentScreen, setCurrentScreen] = useState<ScreenState>("splash");

  // Onboarding States
  const [householdSize, setHouseholdSize] = useState<string>("1");
  const [selectedItems, setSelectedItems] = useState<string[]>(["vegetables"]);
  const [alerts, setAlerts] = useState({
    sound: true,
    vibration: false,
    popup: true,
  });
  const [cameraStepTouched, setCameraStepTouched] = useState(false);

  // Simulated Camera streams
  const [cameraPermissionGranted, setCameraPermissionGranted] = useState<boolean | null>(null);
  const [realCameraActive, setRealCameraActive] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (initialStep) {
      setCurrentScreen(initialStep as ScreenState);
    }
  }, [initialStep]);

  // Handle Splash auto transition
  useEffect(() => {
    if (currentScreen === "splash") {
      const timer = setTimeout(() => {
        setCurrentScreen("welcome");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [currentScreen]);

  // Handle Scan trigger animation
  useEffect(() => {
    if (currentScreen === "step1_scanning") {
      const timer = setTimeout(() => {
        setCurrentScreen("step2_found");
      }, 2400);
      return () => clearTimeout(timer);
    }
  }, [currentScreen]);

  // Handle camera permission & initiation
  const startRealCamera = async () => {
    try {
      setCameraPermissionGranted(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraPermissionGranted(true);
      setRealCameraActive(true);
    } catch (err) {
      console.warn("Camera access failed, falling back to beautiful simulation", err);
      setCameraPermissionGranted(false);
      setRealCameraActive(false);
    }
  };

  const stopRealCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setRealCameraActive(false);
  };

  useEffect(() => {
    if (currentScreen !== "step4_camera_active") {
      stopRealCamera();
    }
  }, [currentScreen]);

  const handleToggleItem = (item: string) => {
    if (selectedItems.includes(item)) {
      setSelectedItems(selectedItems.filter((i) => i !== item));
    } else {
      setSelectedItems([...selectedItems, item]);
    }
  };

  const handleFinish = () => {
    if (!alerts.sound && !alerts.vibration && !alerts.popup) return;
    onComplete({
      householdSize,
      commonItems: selectedItems,
      alertStyle: alerts,
    });
  };

  // Screen Progress Mapping
  const getStepProgress = (): { current: number; total: number } => {
    switch (currentScreen) {
      case "step1_connect":
      case "step1_scanning":
        return { current: 1, total: 5 };
      case "step2_found":
        return { current: 2, total: 5 };
      case "step3_household":
        return { current: 3, total: 5 };
      case "step4_camera_inactive":
      case "step4_camera_active":
        return { current: 4, total: 5 };
      case "step5_alerts":
        return { current: 5, total: 5 };
      default:
        return { current: 1, total: 5 };
    }
  };

  const { current: stepNum, total: totalSteps } = getStepProgress();
  const progressPercent = (stepNum / totalSteps) * 100;
  const hasSelectedAnyCategory = selectedItems.length > 0;
  const hasAtLeastOneAlert = alerts.sound || alerts.vibration || alerts.popup;

  // Custom screen header
  const renderHeader = (backTarget: ScreenState) => (
    <div className="flex items-center gap-4 py-3 px-1 mb-5">
      <button
        id={`back-btn-${currentScreen}`}
        onClick={() => {
          stopRealCamera();
          setCurrentScreen(backTarget);
        }}
        className="w-10 h-10 rounded-full bg-white flex items-center justify-center cursor-pointer text-gray-800 border border-gray-100/60 active:scale-95 transition-all shadow-sm"
      >
        <ChevronLeft size={20} strokeWidth={2.5} />
      </button>

      {/* Progress Track */}
      <div className="flex-1 flex items-center gap-3">
        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="h-full bg-[#F3913F] rounded-full"
          />
        </div>
        <span className="font-display font-bold text-sm text-[#111111]">
          {stepNum}/{totalSteps}
        </span>
      </div>
    </div>
  );

  return (
    <div className="w-full h-full bg-[#FAF7F2] text-gray-800 flex flex-col justify-between overflow-y-auto font-sans relative">
      {/* Dynamic Screen View with Motion Transitions */}
      <AnimatePresence mode="wait">
        {currentScreen === "splash" && (
          <motion.div
            key="splash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="flex-1 flex flex-col items-center justify-center p-6 h-full cursor-pointer"
            onClick={() => setCurrentScreen("welcome")}
          >
            <motion.div
              initial={{ scale: 0.8, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 100, damping: 15 }}
              className="w-32 h-32 rounded-full bg-[#FFEEDA] flex items-center justify-center shadow-sm relative overflow-hidden group mb-4"
            >
              <div className="absolute inset-0 bg-gradient-radial from-[#FFFAF2] to-transparent opacity-80" />
              <ShieldCheck className="w-16 h-16 text-[#F3913F] relative z-10" strokeWidth={1.8} />
            </motion.div>
            <span className="text-xs text-gray-400 font-mono tracking-wider animate-pulse pt-2">
              CLiCK TO SKiP
            </span>
          </motion.div>
        )}

        {currentScreen === "welcome" && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="flex-1 flex flex-col items-center justify-center p-6 pb-12 h-full text-center"
          >
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="w-24 h-24 rounded-full bg-[#FFEEDA] flex items-center justify-center shadow-sm mb-6">
                <ShieldCheck className="w-12 h-12 text-[#F3913F]" strokeWidth={2} />
              </div>

              <h1 className="sg-h1 text-3xl font-display font-black text-[#111111] mb-3 tracking-tight">
                SilverGuard
              </h1>

              <p className="text-base text-gray-600 max-w-xs leading-relaxed font-sans px-2">
                Your friendly kitchen assistant for food safety and peace of mind.
              </p>
            </div>

            <button
              id="get-started-btn"
              onClick={() => setCurrentScreen("step1_connect")}
              className="w-full py-4 px-6 rounded-2xl bg-[#F3913F] text-white font-sans font-bold text-base hover:bg-[#e07f2e] active:scale-[0.99] transition-all duration-200 cursor-pointer shadow-md shadow-orange-500/10"
            >
              Get Started &gt;
            </button>
          </motion.div>
        )}

        {currentScreen === "step1_connect" && (
          <motion.div
            key="step1_connect"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col justify-between p-6 h-full"
          >
            <div>
              {renderHeader("welcome")}

              <h2 className="sg-h2 text-2xl font-display font-black text-[#111111] mb-2">
                Connect Device
              </h2>
              <p className="text-sm font-sans text-gray-600 mb-6">
                Locate the QR code or NFC tag on the device.
              </p>

              {/* QR Bracket frame */}
              <div className="w-full aspect-square max-w-[280px] mx-auto bg-white rounded-3xl border border-gray-100 flex flex-col items-center justify-center p-6 shadow-sm relative overflow-hidden group">
                <div className="absolute top-6 left-6 w-6 h-6 border-t-4 border-l-4 border-[#007AFF] rounded-tl-md" />
                <div className="absolute top-6 right-6 w-6 h-6 border-t-4 border-r-4 border-[#007AFF] rounded-tr-md" />
                <div className="absolute bottom-6 left-6 w-6 h-6 border-b-4 border-l-4 border-[#007AFF] rounded-bl-md" />
                <div className="absolute bottom-6 right-6 w-6 h-6 border-b-4 border-r-4 border-[#007AFF] rounded-br-md" />

                {/* Animated Scanner Graphic */}
                <div className="w-24 h-24 mb-4 flex items-center justify-center relative">
                  <div className="absolute inset-0 border border-gray-200 rounded-lg flex items-center justify-center">
                    <div className="w-16 h-16 border-2 border-dashed border-gray-300 rounded flex flex-col justify-between p-2">
                      <div className="w-3 h-3 bg-gray-400 rounded-xs" />
                      <div className="w-3 h-3 bg-gray-400 rounded-xs self-end" />
                    </div>
                  </div>
                  <motion.div
                    animate={{
                      y: [-40, 40],
                    }}
                    transition={{
                      repeat: Infinity,
                      repeatType: "reverse",
                      duration: 1.8,
                      ease: "easeInOut",
                    }}
                    className="absolute left-1 right-1 h-0.5 bg-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.8)]"
                  />
                </div>

                <span className="text-xs font-sans font-medium text-gray-400 text-center">
                  Point camera at code
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <button
                id="scan-code-btn"
                onClick={() => setCurrentScreen("step1_scanning")}
                className="w-full py-4 px-6 rounded-2xl bg-[#F3913F] text-white font-sans font-bold text-base hover:bg-[#e07f2e] active:scale-[0.99] transition-all cursor-pointer shadow-md shadow-orange-500/10"
              >
                Scan Code
              </button>

              <button
                id="no-code-btn"
                onClick={() => setCurrentScreen("step2_found")}
                className="w-full text-center text-[#555555] font-sans font-medium text-sm hover:text-gray-900 active:scale-95 transition-all duration-150 cursor-pointer block py-1"
              >
                I don't have a code
              </button>
            </div>
          </motion.div>
        )}

        {currentScreen === "step1_scanning" && (
          <motion.div
            key="step1_scanning"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col justify-between p-6 h-full"
          >
            <div>
              {renderHeader("step1_connect")}

              <h2 className="sg-h2 text-2xl font-display font-black text-[#111111] mb-2">
                Connect Device
              </h2>
              <p className="text-sm font-sans text-gray-600 mb-6">
                Locate the QR code or NFC tag on the device.
              </p>

              {/* QR Scanner loading state */}
              <div className="w-full aspect-square max-w-[280px] mx-auto bg-white rounded-3xl border border-gray-100 flex flex-col items-center justify-center p-6 shadow-sm relative overflow-hidden">
                <div className="absolute top-6 left-6 w-6 h-6 border-t-4 border-l-4 border-orange-400 rounded-tl-md" />
                <div className="absolute top-6 right-6 w-6 h-6 border-t-4 border-r-4 border-orange-400 rounded-tr-md" />
                <div className="absolute bottom-6 left-6 w-6 h-6 border-b-4 border-l-4 border-orange-400 rounded-bl-md" />
                <div className="absolute bottom-6 right-6 w-6 h-6 border-b-4 border-r-4 border-orange-400 rounded-br-md" />

                {/* Simulated Orange Spinning Segmented wheel */}
                <div className="relative mb-6">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}
                    className="w-16 h-16 rounded-full border-4 border-[#FFEEDA] border-t-[#F3913F] flex items-center justify-center"
                  />
                </div>

                <motion.span
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
                  className="text-base font-sans font-bold text-[#F3913F]"
                >
                  Scanning...
                </motion.span>
              </div>
            </div>

            <div>
              <button
                onClick={() => setCurrentScreen("step1_connect")}
                className="w-full py-4 px-6 rounded-2xl bg-white border border-orange-200 text-[#F3913F] font-sans font-bold text-base text-center active:scale-[0.99] transition-all cursor-pointer"
              >
                Cancel Scan
              </button>
            </div>
          </motion.div>
        )}

        {currentScreen === "step2_found" && (
          <motion.div
            key="step2_found"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col justify-between p-6 h-full"
          >
            <div>
              {renderHeader("step1_connect")}

              <h2 className="sg-h2 text-2xl font-display font-black text-[#111111] mb-2">
                Device Found!
              </h2>
              <p className="text-sm font-sans text-gray-600 mb-6">
                We've detected a device nearby. Is that correct?
              </p>

              {/* Dynamic device indicator card */}
              <div className="w-full max-w-[280px] mx-auto bg-white rounded-3xl border border-gray-100 flex flex-col items-center justify-center p-8 shadow-sm relative">
                <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center mb-5">
                  <Check className="w-8 h-8 text-emerald-500" strokeWidth={2.5} />
                </div>

                <h3 className="sg-h3 font-display font-bold text-lg text-gray-900 mb-1 text-center">
                  Smart Device 2025
                </h3>
                <span className="font-mono text-xs text-gray-400 tracking-wider">
                  S/N: 888-888
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <button
                id="connect-yes-btn"
                onClick={() => setCurrentScreen("step3_household")}
                className="w-full py-4 px-6 rounded-2xl bg-[#F3913F] text-white font-sans font-bold text-base hover:bg-[#e07f2e] active:scale-[0.99] transition-all cursor-pointer shadow-md shadow-orange-500/10"
              >
                Yes, Connect
              </button>

              <button
                id="connect-retry-btn"
                onClick={() => setCurrentScreen("step1_connect")}
                className="w-full py-4 px-6 rounded-2xl border border-orange-200 bg-orange-50/20 text-[#F3913F] font-sans font-bold text-base hover:bg-orange-50/50 active:scale-[0.99] transition-all cursor-pointer text-center"
              >
                Try Again
              </button>
            </div>
          </motion.div>
        )}

        {currentScreen === "step3_household" && (
          <motion.div
            key="step3_household"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col justify-between p-6 h-full"
          >
            <div>
              {renderHeader("step2_found")}

              <h2 className="sg-h2 text-2xl font-display font-black text-[#111111] mb-2">
                Household Setup
              </h2>
              <p className="text-sm font-sans text-gray-600 mb-6">
                Help us tailor your experience. What do you usually buy?
              </p>

              {/* Household size */}
              <div className="mb-6">
                <h3 className="sg-h3 text-sm font-sans font-bold text-gray-800 mb-3">
                  Household Size
                </h3>
                <div className="flex gap-2.5">
                  {["1", "2", "3", "more"].map((size) => (
                    <button
                      key={size}
                      id={`size-btn-${size}`}
                      onClick={() => setHouseholdSize(size)}
                      className={`flex-1 py-2 px-3 rounded-2xl font-display font-medium text-sm transition-all duration-150 cursor-pointer text-center capitalize ${
                        householdSize === size
                          ? "bg-[#007AFF] text-white shadow-sm shadow-blue-500/15"
                          : "bg-white text-gray-500 hover:text-gray-900 hover:bg-gray-50 border border-gray-100"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Common items category */}
              <div>
                <h3 className="sg-h3 text-sm font-sans font-bold text-gray-800 mb-3">
                  Common Items
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: "vegetables", label: "Vegetables", icon: Carrot },
                    { id: "meat", label: "Meat", icon: Beef },
                    { id: "dairy", label: "Dairy", icon: Milk },
                    { id: "cooked", label: "Cooked Meals", icon: Soup },
                  ].map((category) => {
                    const CatIcon = category.icon;
                    const isSelected = selectedItems.includes(category.id);
                    return (
                      <button
                        key={category.id}
                        id={`category-btn-${category.id}`}
                        onClick={() => handleToggleItem(category.id)}
                        className={`p-4 rounded-2xl flex flex-col items-center justify-center border transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? "bg-[#FFEEDA] border-[#F3913F] text-[#F3913F]"
                            : "bg-white border-gray-100 text-gray-500 hover:border-gray-200"
                        }`}
                      >
                        <CatIcon className="w-8 h-8 mb-2" strokeWidth={1.8} />
                        <span className="font-sans font-bold text-xs">
                          {category.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <button
                id="household-next-btn"
                onClick={() => setCurrentScreen("step4_camera_inactive")}
                disabled={!hasSelectedAnyCategory}
                className={`w-full py-4 px-6 rounded-2xl font-sans font-bold text-base transition-all shadow-md shadow-orange-500/10 ${
                  hasSelectedAnyCategory
                    ? "bg-[#F3913F] text-white hover:bg-[#e07f2e] active:scale-[0.99] cursor-pointer"
                    : "bg-orange-200 text-white cursor-not-allowed"
                }`}
              >
                Next Step
              </button>
              {!hasSelectedAnyCategory && (
                <p className="text-xs text-orange-600 font-sans mt-2 text-center">
                  Select at least one common item to continue.
                </p>
              )}
            </div>
          </motion.div>
        )}

        {currentScreen === "step4_camera_inactive" && (
          <motion.div
            key="step4_camera_inactive"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col justify-between p-6 h-full"
          >
            <div>
              {renderHeader("step3_household")}

              <h2 className="sg-h2 text-2xl font-display font-black text-[#111111] mb-2">
                Camera Setup
              </h2>
              <p className="text-sm font-sans text-gray-600 mb-6">
                We need to see inside the fridge. Please align the shelf with the lines.
              </p>

              {/* Viewport Frame */}
              <div className="w-full aspect-[4/3] max-w-[320px] mx-auto bg-[#1D1F24] rounded-3xl border border-gray-800 flex flex-col items-center justify-center p-6 shadow-md relative overflow-hidden group">
                <div className="w-12 h-12 rounded-full bg-gray-800/80 flex items-center justify-center mb-3 text-gray-400">
                  <CameraOff size={22} strokeWidth={1.8} />
                </div>
                <button
                  id="activate-camera-btn"
                  onClick={() => {
                    setCameraStepTouched(true);
                    setCurrentScreen("step4_camera_active");
                    startRealCamera();
                  }}
                  className="px-4 py-2 bg-sky-500/20 hover:bg-sky-500/30 text-sky-400 border border-sky-500/30 rounded-full font-sans font-bold text-xs cursor-pointer flex items-center gap-1.5 active:scale-95 transition-all"
                >
                  <Camera size={14} />
                  Turn on camera
                </button>
              </div>
            </div>

            <div>
              <button
                id="camera-inactive-next-btn"
                onClick={() => setCurrentScreen("step5_alerts")}
                disabled={!cameraStepTouched}
                className={`w-full py-4 px-6 rounded-2xl font-sans font-bold text-base transition-all shadow-md shadow-orange-500/10 ${
                  cameraStepTouched
                    ? "bg-[#F3913F] text-white hover:bg-[#e07f2e] active:scale-[0.99] cursor-pointer"
                    : "bg-orange-200 text-white cursor-not-allowed"
                }`}
              >
                Looks Good
              </button>
              {!cameraStepTouched && (
                <p className="text-xs text-orange-600 font-sans mt-2 text-center">
                  Turn on camera once before continuing.
                </p>
              )}
            </div>
          </motion.div>
        )}

        {currentScreen === "step4_camera_active" && (
          <motion.div
            key="step4_camera_active"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col justify-between p-6 h-full"
          >
            <div>
              {renderHeader("step4_camera_inactive")}

              <h2 className="sg-h2 text-2xl font-display font-black text-[#111111] mb-2">
                Camera Setup
              </h2>
              <p className="text-sm font-sans text-gray-600 mb-6">
                We need to see inside the fridge. Please align the shelf with the lines.
              </p>

              {/* Active VIEWPORT frame */}
              <div className="w-full aspect-[4/3] max-w-[320px] mx-auto bg-slate-950 rounded-3xl border-2 border-slate-900 flex flex-col items-center justify-center shadow-md relative overflow-hidden">
                {realCameraActive ? (
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  /* Gorgeous CSS/SVG simulated fridge view */
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-slate-900 via-[#1E2530] to-slate-950 flex flex-col justify-between p-4 overflow-hidden">
                    {/* Simulated Fridge items */}
                    <div className="flex justify-around items-end pt-5 opacity-65">
                      <div className="w-8 h-12 bg-emerald-500/20 border border-emerald-400/40 rounded-md flex items-center justify-center font-mono text-[8px] text-emerald-300">
                        Veg
                      </div>
                      <div className="w-6 h-14 bg-[#F3913F]/20 border border-[#F3913F]/30 rounded-sm flex items-center justify-center font-mono text-[8px] text-orange-200">
                        Milk
                      </div>
                      <div className="w-10 h-8 bg-amber-500/15 border border-amber-400/30 rounded-lg flex items-center justify-center font-mono text-[8px] text-amber-200">
                        Food
                      </div>
                    </div>

                    <div className="h-0.5 bg-white/20 w-full relative">
                      <div className="absolute -top-1.5 left-1/4 px-2 py-0.5 bg-orange-400 text-slate-950 rounded-xs text-[6px] font-mono leading-none">
                        SHELF 1
                      </div>
                    </div>

                    <div className="flex justify-around items-end pb-4 opacity-40">
                      <div className="w-7 h-10 bg-sky-500/20 border border-sky-400/30 rounded" />
                      <div className="w-9 h-11 bg-rose-500/20 border border-rose-400/30 rounded-md" />
                    </div>
                  </div>
                )}

                {/* Grid Overlay */}
                <div className="absolute inset-0 pointer-events-none flex flex-col justify-between">
                  <div className="flex-1 grid grid-cols-2 grid-rows-2">
                    <div className="border-r border-b border-white/25" />
                    <div className="border-b border-white/25" />
                    <div className="border-r border-white/25" />
                    <div className="border-white/25" />
                  </div>
                </div>

                {/* Corners orange boundaries */}
                <div className="absolute inset-4 pointer-events-none">
                  <div className="absolute top-0 left-0 w-5 h-5 border-t-4 border-l-4 border-orange-400 rounded-tl-md" />
                  <div className="absolute top-0 right-0 w-5 h-5 border-t-4 border-r-4 border-orange-400 rounded-tr-md" />
                  <div className="absolute bottom-0 left-0 w-5 h-5 border-b-4 border-l-4 border-orange-400 rounded-bl-md" />
                  <div className="absolute bottom-0 right-0 w-5 h-5 border-b-4 border-r-4 border-orange-400 rounded-br-md" />
                </div>

                {/* Alignment Label Tag */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/75 px-3 py-1.5 rounded-full border border-white/10 flex items-center gap-1">
                  <span className="text-[10px] font-sans font-bold text-white tracking-wider uppercase">
                    Align Shelf Here
                  </span>
                </div>

                {/* Optional switcher directly on feed if camera failed/fallback */}
                {!realCameraActive && (
                  <button
                    id="try-real-cam-btn"
                    onClick={startRealCamera}
                    className="absolute top-3 right-3 bg-black/60 hover:bg-black/90 text-white rounded-full p-1.5 border border-white/10 active:scale-90 transition-all cursor-pointer"
                    title="Try accessing physical camera"
                  >
                    <RefreshCw size={12} />
                  </button>
                )}
              </div>
            </div>

            <div>
              <button
                id="camera-active-next-btn"
                onClick={() => {
                  setCameraStepTouched(true);
                  stopRealCamera();
                  setCurrentScreen("step5_alerts");
                }}
                className="w-full py-4 px-6 rounded-2xl bg-[#F3913F] text-white font-sans font-bold text-base hover:bg-[#e07f2e] active:scale-[0.99] transition-all cursor-pointer shadow-md shadow-orange-500/10"
              >
                Looks Good
              </button>
            </div>
          </motion.div>
        )}

        {currentScreen === "step5_alerts" && (
          <motion.div
            key="step5_alerts"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col justify-between p-6 h-full"
          >
            <div>
              {renderHeader("step4_camera_inactive")}

              <h2 className="sg-h2 text-2xl font-display font-black text-[#111111] mb-2">
                Alert Style
              </h2>
              <p className="text-sm font-sans text-gray-600 mb-6">
                How should we tell you if food is expiring?
              </p>

              {/* Toggle checklist of alert styling */}
              <div className="space-y-3.5">
                {[
                  {
                    id: "sound",
                    title: "Sound Alert",
                    description: "Play a gentle chime",
                    icon: Bell,
                    active: alerts.sound,
                    primaryColor: "#F3913F",
                  },
                  {
                    id: "vibration",
                    title: "Vibration",
                    description: "Phone vibrates",
                    icon: Smartphone,
                    active: alerts.vibration,
                    primaryColor: "#EAEAEA",
                  },
                  {
                    id: "popup",
                    title: "Screen Pop-up",
                    description: "Large message on screen",
                    icon: MessageSquare,
                    active: alerts.popup,
                    primaryColor: "#F3913F",
                  },
                ].map((item) => {
                  const IconComp = item.icon;
                  return (
                    <div
                      key={item.id}
                      onClick={() =>
                        setAlerts({
                          ...alerts,
                          [item.id]: !alerts[item.id as keyof typeof alerts],
                        })
                      }
                      className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition-all duration-200 ${
                        item.active
                          ? "bg-white border-blue-400 ring-1 ring-blue-400/30"
                          : "bg-white border-gray-100 opacity-80"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center transition-colors"
                          style={{
                            backgroundColor: item.active ? "#FFEEDA" : "#F4F4F4",
                          }}
                        >
                          <IconComp
                            className="w-5 h-5 transition-colors"
                            style={{
                              color: item.active ? "#F3913F" : "#777777",
                            }}
                          />
                        </div>
                        <div className="text-left">
                          <h4 className="sg-h4 font-heading font-bold text-sm text-gray-900">
                            {item.title}
                          </h4>
                          <span className="text-xs font-sans text-gray-400">
                            {item.description}
                          </span>
                        </div>
                      </div>

                      {/* iOS Style Custom Toggle Switch */}
                      <div
                        className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-250 ${
                          item.active ? "bg-emerald-500" : "bg-gray-200"
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-250 ${
                            item.active ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <button
                id="finish-setup-btn"
                onClick={handleFinish}
                disabled={!hasAtLeastOneAlert}
                className={`w-full py-4 px-6 rounded-2xl font-sans font-bold text-base transition-all shadow-md shadow-orange-500/10 ${
                  hasAtLeastOneAlert
                    ? "bg-[#F3913F] text-white hover:bg-[#e07f2e] active:scale-[0.99] cursor-pointer"
                    : "bg-orange-200 text-white cursor-not-allowed"
                }`}
              >
                Finish Setup
              </button>
              {!hasAtLeastOneAlert && (
                <p className="text-xs text-orange-600 font-sans mt-2 text-center">
                  Keep at least one alert style enabled.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
