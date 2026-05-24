/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Home,
  LayoutGrid,
  Clock,
  Settings,
  Bell,
  X,
  Send,
  Mic,
  ChevronLeft
} from "lucide-react";
import { AppSettings, OnboardingData } from "../types";
import HomeTab from "./HomeTab";
import FridgeTab from "./FridgeTab";
import HistoryTab from "./HistoryTab";
import SettingsTab from "./SettingsTab";
import spriteIcon from "../assets/icons/sprite-icon.png";

interface DashboardProps {
  onboardingData: OnboardingData;
  onReset: () => void;
  key?: React.Key;
}

interface RichFoodItem {
  id: string;
  name: string;
  category: "vegetables" | "meat" | "dairy" | "cooked";
  expiryDays: number;
  addedDate: string;
  riskStatus: "risk" | "safe" | "warning";
  riskReason?: string;
  sealStatus: "opened" | "sealed";
  freshnessPercent: number;
}

const INITIAL_RICH_FOOD_ITEMS: RichFoodItem[] = [
  {
    id: "1",
    name: "Tomato",
    category: "vegetables",
    expiryDays: 1,
    addedDate: "2026-05-23",
    riskStatus: "risk",
    riskReason: "High Humidity detected.",
    sealStatus: "opened",
    freshnessPercent: 45
  },
  {
    id: "2",
    name: "Broccoli",
    category: "vegetables",
    expiryDays: 2,
    addedDate: "2026-05-23",
    riskStatus: "warning",
    sealStatus: "sealed",
    freshnessPercent: 65
  },
  {
    id: "3",
    name: "M&S Salmon",
    category: "meat",
    expiryDays: 4,
    addedDate: "2026-05-24",
    riskStatus: "safe",
    sealStatus: "sealed",
    freshnessPercent: 75
  },
  {
    id: "4",
    name: "Lemon",
    category: "dairy",
    expiryDays: 7,
    addedDate: "2026-05-24",
    riskStatus: "safe",
    sealStatus: "sealed",
    freshnessPercent: 90
  }
];

type TabId = "home" | "fridge" | "history" | "settings";
type AssistantRole = "assistant" | "user";

interface AssistantMessage {
  role: AssistantRole;
  text: string;
}

const DEFAULT_SETTINGS: AppSettings = {
  adminMode: false,
  notificationFrequency: "medium",
  silentMode: false,
  waterVapour: 70,
  humidityRatio: 60,
  wifiName: "Home_5G",
  cameraActive: true,
  onlyLocal: true
};

export default function Dashboard({ onboardingData, onReset }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [items, setItems] = useState<RichFoodItem[]>(INITIAL_RICH_FOOD_ITEMS);
  const [activeAlert, setActiveAlert] = useState<string | null>(null);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const lastNotificationAtRef = useRef(0);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantListening, setAssistantListening] = useState(false);
  const [assistantInput, setAssistantInput] = useState("");
  const [assistantMessages, setAssistantMessages] = useState<AssistantMessage[]>([
    {
      role: "assistant",
      text: "Hey! I can help control this app. Try: open fridge, turn silent mode on, camera off, or check risk items."
    }
  ]);

  const getNotificationCooldownMs = () => {
    if (settings.notificationFrequency === "low") return 6000;
    if (settings.notificationFrequency === "medium") return 2500;
    return 0;
  };

  const triggerNotification = (message: string) => {
    const now = Date.now();
    const cooldownMs = getNotificationCooldownMs();
    if (now - lastNotificationAtRef.current < cooldownMs) return;
    lastNotificationAtRef.current = now;

    if (!settings.silentMode) {
      setActiveAlert(message);
    }
    setActionFeedback(message.replace(/^[^\w]+/, ""));

    // Dynamic browser audio ping
    if (onboardingData.alertStyle.sound && !settings.silentMode) {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); 
        gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.12);
      } catch (err) {
        console.log("Audio feedback skipped", err);
      }
    }

    setTimeout(() => {
      setActiveAlert(null);
    }, 3000);
    setTimeout(() => {
      setActionFeedback(null);
    }, 1600);
  };

  const handleReset = () => {
    onReset();
  };

  const pushAssistantMessage = (role: AssistantRole, text: string) => {
    setAssistantMessages((prev) => [...prev, { role, text }]);
  };

  const runAssistantCommand = (rawText: string) => {
    const text = rawText.trim().toLowerCase();
    if (!text) return;

    pushAssistantMessage("user", rawText);

    const riskCount = items.filter((item) => item.riskStatus === "risk").length;
    const warningCount = items.filter((item) => item.riskStatus === "warning").length;

    if (text.includes("home")) {
      setActiveTab("home");
      pushAssistantMessage("assistant", "Opened Home page.");
      return;
    }
    if (text.includes("fridge")) {
      setActiveTab("fridge");
      pushAssistantMessage("assistant", "Opened Fridge View.");
      return;
    }
    if (text.includes("history")) {
      setActiveTab("history");
      pushAssistantMessage("assistant", "Opened History Log.");
      return;
    }
    if (text.includes("setting")) {
      setActiveTab("settings");
      pushAssistantMessage("assistant", "Opened Settings.");
      return;
    }
    if (text.includes("silent") && (text.includes("on") || text.includes("open"))) {
      setSettings((prev) => ({ ...prev, silentMode: true }));
      pushAssistantMessage("assistant", "Silent Mode is now ON.");
      return;
    }
    if (text.includes("silent") && (text.includes("off") || text.includes("close"))) {
      setSettings((prev) => ({ ...prev, silentMode: false }));
      pushAssistantMessage("assistant", "Silent Mode is now OFF.");
      return;
    }
    if (text.includes("camera") && (text.includes("off") || text.includes("close"))) {
      setSettings((prev) => ({ ...prev, cameraActive: false }));
      pushAssistantMessage("assistant", "Camera has been turned OFF (Privacy Mode style).");
      return;
    }
    if (text.includes("camera") && (text.includes("on") || text.includes("open"))) {
      setSettings((prev) => ({ ...prev, cameraActive: true }));
      pushAssistantMessage("assistant", "Camera has been turned ON.");
      return;
    }
    if (text.includes("scan")) {
      setActiveTab("fridge");
      triggerNotification("📷 Simulated scan started in Fridge View.");
      pushAssistantMessage("assistant", "Switched to Fridge View and started a simulated scan.");
      return;
    }
    if (text.includes("risk") || text.includes("alert")) {
      pushAssistantMessage(
        "assistant",
        `Current fridge status: ${riskCount} high-risk item(s), ${warningCount} warning item(s).`
      );
      return;
    }

    pushAssistantMessage(
      "assistant",
      "I can help with: open home/fridge/history/settings, silent mode on/off, camera on/off, scan fridge, check risk."
    );
  };

  const handleAssistantSend = () => {
    if (!assistantInput.trim()) return;
    runAssistantCommand(assistantInput);
    setAssistantInput("");
  };

  const handleAssistantChip = (cmd: string) => {
    runAssistantCommand(cmd);
  };

  const simulateListening = () => {
    setAssistantListening(true);
    setTimeout(() => {
      setAssistantListening(false);
      runAssistantCommand("open fridge and check risk");
    }, 1400);
  };

  const handleTabChange = (tab: TabId, feedback: string) => {
    if (activeTab !== tab) {
      setActiveTab(tab);
      triggerNotification(feedback);
      return;
    }
    setActionFeedback(feedback);
    setTimeout(() => setActionFeedback(null), 1200);
  };

  const riskCount = items.filter((item) => item.riskStatus === "risk").length;
  const warningCount = items.filter((item) => item.riskStatus === "warning").length;
  const riskyItems = items.filter((item) => item.riskStatus !== "safe");

  return (
    <div className="w-full h-full bg-[#FAF7F2] text-gray-800 flex flex-col justify-between overflow-hidden relative font-sans">
      
      {/* Floating Application Notifications Banner precisely matching layout */}
      <AnimatePresence>
        {activeAlert && onboardingData.alertStyle.popup && !settings.silentMode && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="absolute top-4 left-4 right-4 bg-slate-900 border border-slate-800/80 p-4 rounded-2.5xl shadow-xl flex items-start gap-3 z-50 text-left"
          >
            <div className="w-8 h-8 rounded-full bg-orange-500/15 text-orange-400 flex items-center justify-center shrink-0">
              <Bell className="w-4.5 h-4.5" />
            </div>
            <div className="flex-1">
              <span className="text-[9px] font-mono text-orange-400 font-bold tracking-widest uppercase">
                SilverGuard Alert
              </span>
              <p className="text-xs font-semibold text-white mt-0.5 leading-snug">
                {activeAlert}
              </p>
            </div>
            <button
              onClick={() => setActiveAlert(null)}
              className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Tab Screen Deck (Scrollable content) */}
      <div className="flex-1 overflow-y-auto pb-28">
        <AnimatePresence mode="wait">
          {activeTab === "home" && (
            <HomeTab
              key="home-tab"
              onTriggerNotification={triggerNotification}
              settings={settings}
              riskItems={riskyItems}
              onOpenRiskCenter={() => handleTabChange("fridge", "Opened risk center in Fridge View.")}
            />
          )}

          {activeTab === "fridge" && (
            <FridgeTab
              key="fridge-tab"
              items={items}
              setItems={setItems}
              settings={settings}
              onTriggerNotification={triggerNotification}
            />
          )}

          {activeTab === "history" && (
            <HistoryTab key="history-tab" onTriggerNotification={triggerNotification} />
          )}

          {activeTab === "settings" && (
            <SettingsTab
              key="settings-tab"
              onTriggerNotification={triggerNotification}
              settings={settings}
              onSettingsChange={setSettings}
              onRestoreDefault={() => {
                setSettings(DEFAULT_SETTINGS);
                triggerNotification("Settings restored to default.");
              }}
            />
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {actionFeedback && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="absolute bottom-[5.5rem] left-1/2 -translate-x-1/2 z-40 px-3 py-1.5 rounded-full bg-slate-900/90 text-white text-xs font-semibold shadow-lg"
            aria-live="polite"
          >
            {actionFeedback}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Smart Assistant Sprite Button */}
      <button
        onClick={() => setAssistantOpen(true)}
        className="absolute bottom-24 right-5 z-[45] w-16 h-16 rounded-[30px] bg-[#F59A3F] shadow-lg flex items-center justify-center"
        aria-label="Open assistant"
      >
        <img src={spriteIcon} alt="assistant sprite" className="w-16 h-16 rounded-[30px] object-cover" />
      </button>

      {/* Smart Assistant Panel (local simulation only) */}
      <AnimatePresence>
        {assistantOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[60] bg-black/25 backdrop-blur-[1px] flex items-end"
          >
            <motion.div
              initial={{ y: 40, opacity: 0.7 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0.7 }}
              className="w-full bg-[#F7F3EC] rounded-t-[28px] border-t border-gray-200 p-4 pb-5 max-h-[82%] flex flex-col"
            >
              <div className="flex items-center justify-between mb-3">
                <button
                  onClick={() => setAssistantOpen(false)}
                  className="w-9 h-9 rounded-xl bg-white border border-gray-200 text-slate-600 flex items-center justify-center"
                >
                  <ChevronLeft size={18} />
                </button>
                <div className="text-sm font-bold text-slate-700">Smart Sprite (Simulated)</div>
                <div className="w-9" />
              </div>

              <div className="flex items-center justify-center mb-3">
                <img src={spriteIcon} alt="assistant sprite" className="w-12 h-12 rounded-[22px] object-cover" />
              </div>

              <div className="mb-2 text-[11px] text-slate-500 font-medium">
                Current risk summary: {riskCount} high-risk, {warningCount} warning.
              </div>

              {assistantListening && (
                <div className="mx-auto mb-3 text-xs font-semibold text-white bg-[#F59A3F] px-3 py-1.5 rounded-full">
                  The AI assistant is listening...
                </div>
              )}

              <div className="flex gap-2 mb-3 overflow-x-auto pb-1">
                {["open fridge", "check risk", "silent mode on", "camera off"].map((chip) => (
                  <button
                    key={chip}
                    onClick={() => handleAssistantChip(chip)}
                    className="shrink-0 px-3 py-2 rounded-xl bg-[#F59A3F] text-white text-xs font-bold"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {assistantMessages.map((msg, idx) => (
                  <div key={`${msg.role}-${idx}`} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[86%] rounded-2xl px-3 py-2 text-sm leading-snug ${
                        msg.role === "user"
                          ? "bg-[#F59A3F] text-white"
                          : "bg-[#EFE3D3] text-slate-800"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={simulateListening}
                  className="w-10 h-10 rounded-xl bg-white border border-gray-200 text-slate-600 flex items-center justify-center"
                >
                  <Mic size={17} />
                </button>
                <input
                  value={assistantInput}
                  onChange={(e) => setAssistantInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAssistantSend();
                  }}
                  placeholder="Type command: open home / camera off / check risk..."
                  className="flex-1 h-10 rounded-xl border border-gray-200 px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-200"
                />
                <button
                  onClick={handleAssistantSend}
                  className="w-10 h-10 rounded-xl bg-[#F59A3F] text-white flex items-center justify-center"
                >
                  <Send size={16} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Persistent Bottom Floating Navigation Bar precisely matching screenshots (Premium Dark Theme) */}
      <div className="absolute bottom-4 left-4 right-4 bg-[#141519] border border-[#23242B]/80 py-3.5 px-5 flex justify-around items-center z-40 shadow-2xl rounded-2xl animate-fade-in/10">
        
        {/* Navigation Item Home */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
          onClick={() => {
            handleTabChange("home", "Home opened");
          }}
          className={`flex flex-col items-center justify-center transition-all cursor-pointer relative ${
            activeTab === "home" ? "text-[#F3913F] scale-105" : "text-slate-400 hover:text-white"
          }`}
        >
          <Home size={20} strokeWidth={activeTab === "home" ? 2.5 : 2} />
          <span className="text-[9px] font-sans font-black mt-1">Home</span>
          {activeTab === "home" && (
            <span className="absolute -top-1 right-2 w-1.5 h-1.5 rounded-full bg-[#F3913F]" />
          )}
        </motion.button>

        {/* Navigation Item Fridge View */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
          onClick={() => {
            handleTabChange("fridge", "Fridge View opened");
          }}
          className={`flex flex-col items-center justify-center transition-all cursor-pointer relative ${
            activeTab === "fridge" ? "text-[#F3913F] scale-105" : "text-slate-400 hover:text-white"
          }`}
        >
          <LayoutGrid size={20} strokeWidth={activeTab === "fridge" ? 2.5 : 2} />
          <span className="text-[9px] font-sans font-black mt-1">Fridge View</span>
          {activeTab === "fridge" && (
            <span className="absolute -top-1 right-5 w-1.5 h-1.5 rounded-full bg-[#F3913F]" />
          )}
        </motion.button>

        {/* Navigation Item History Logs */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
          onClick={() => {
            handleTabChange("history", "History opened");
          }}
          className={`flex flex-col items-center justify-center transition-all cursor-pointer relative ${
            activeTab === "history" ? "text-[#F3913F] scale-105" : "text-slate-400 hover:text-white"
          }`}
        >
          <Clock size={20} strokeWidth={activeTab === "history" ? 2.5 : 2} />
          <span className="text-[9px] font-sans font-black mt-1">History</span>
          {activeTab === "history" && (
            <span className="absolute -top-1 right-3.5 w-1.5 h-1.5 rounded-full bg-[#F3913F]" />
          )}
        </motion.button>

        {/* Navigation Item Settings */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
          onClick={() => {
            handleTabChange("settings", "Settings opened");
          }}
          className={`flex flex-col items-center justify-center transition-all cursor-pointer relative ${
            activeTab === "settings" ? "text-[#F3913F] scale-105" : "text-slate-400 hover:text-white"
          }`}
        >
          <Settings size={20} strokeWidth={activeTab === "settings" ? 2.5 : 2} />
          <span className="text-[9px] font-sans font-black mt-1">Settings</span>
          {activeTab === "settings" && (
            <span className="absolute -top-1 right-3.5 w-1.5 h-1.5 rounded-full bg-[#F3913F]" />
          )}
        </motion.button>
      </div>

      {/* Invisible Backdoor shortcut to Reset Onboarding state nicely */}
      <div className="absolute top-2 right-2 opacity-0 hover:opacity-100 transition-opacity z-50">
        <button
          onClick={handleReset}
          className="bg-slate-900/80 text-white font-mono text-[8px] p-1.5 rounded-md hover:bg-slate-900 cursor-pointer"
        >
          Reset Setup state
        </button>
      </div>
    </div>
  );
}
