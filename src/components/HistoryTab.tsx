/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  MessageSquareText,
  Check,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Zap,
  AlertTriangle
} from "lucide-react";
import tomatoIcon from "../assets/food-icons/tomato.png";
import salmonIcon from "../assets/food-icons/salmon.png";
import lemonIcon from "../assets/food-icons/lemon.png";
import broccoliIcon from "../assets/food-icons/broccoli.png";

type LogFilter = "air" | "food" | "auto";

interface HistoryTabProps {
  onTriggerNotification: (msg: string) => void;
  key?: React.Key;
}

export default function HistoryTab({ onTriggerNotification }: HistoryTabProps) {
  const [activeFilter, setActiveFilter] = useState<LogFilter>("air");
  const [selectedYear, setSelectedYear] = useState(2025);
  const [selectedMonth, setSelectedMonth] = useState("Sep");
  const STORAGE_KEY = "silverguard-history-view";

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        activeFilter?: LogFilter;
        selectedYear?: number;
        selectedMonth?: string;
      };
      if (parsed.activeFilter) setActiveFilter(parsed.activeFilter);
      if (parsed.selectedYear) setSelectedYear(parsed.selectedYear);
      if (parsed.selectedMonth) setSelectedMonth(parsed.selectedMonth);
    } catch {
      // Keep default values if storage is unavailable/corrupted
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ activeFilter, selectedYear, selectedMonth })
      );
    } catch {
      // Ignore storage failures in restricted environments
    }
  }, [activeFilter, selectedYear, selectedMonth]);

  const calendarDays = Array.from({ length: 30 }, (_, i) => i + 1);
  const hasCalendarData = useMemo(() => selectedMonth !== "Nov", [selectedMonth]);

  const renderFoodCard = (
    icon: string,
    name: string,
    subText: string,
    dotClass: string
  ) => (
    <div className="w-full bg-white border border-gray-100 px-3.5 py-3 rounded-3xl flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-13 h-13 rounded-2xl bg-slate-100 overflow-hidden flex items-center justify-center">
          <img src={icon} alt={name} className="w-10 h-10 object-contain" />
        </div>
        <div className="text-left">
          <span className="text-[18px] leading-none font-display font-black text-slate-900">{name}</span>
          <p className="text-[13px] leading-none text-slate-700 mt-1.5">{subText}</p>
        </div>
      </div>
      <span className={`w-7 h-7 rounded-full ${dotClass}`} />
    </div>
  );

  return (
    <div className="flex-1 flex flex-col justify-between">
      <div className="p-5 text-left pb-28">
        <button className="w-8 h-8 rounded-full text-slate-500 flex items-center justify-center -ml-2 mb-1">
          <ChevronLeft size={24} />
        </button>

        <h2 className="sg-h2 text-4xl font-display font-black text-[#111111] leading-tight mb-4">
          History Log
        </h2>

        <div className="flex gap-2.5 mb-5">
          {[
            { id: "air", label: "Air", icon: TrendingUp },
            { id: "food", label: "Food", icon: MessageSquareText },
            { id: "auto", label: "Auto", icon: Zap },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveFilter(tab.id as LogFilter);
                onTriggerNotification(`Switched History View to: ${tab.label}`);
              }}
              className={`flex-1 py-2.5 px-3 rounded-2xl text-sm font-sans font-bold transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 ${
                activeFilter === tab.id
                  ? "bg-[#F58E4B] text-white shadow-sm shadow-orange-500/15"
                  : "bg-white text-slate-500 hover:text-slate-800 border border-gray-100 shadow-sm"
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeFilter === "air" && (
            <motion.div
              key="air-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="bg-white border border-gray-100 rounded-[28px] p-4 shadow-sm">
                <div className="flex justify-between items-baseline mb-3">
                  <h3 className="sg-h3 text-3xl leading-none font-display font-black text-slate-900">
                    Weekly Trend
                  </h3>
                  <div className="flex gap-1 bg-[#FCE6D0] p-0.5 rounded-lg text-[10px] font-mono">
                    <span className="px-2 py-0.5 rounded-md bg-white font-bold cursor-pointer text-slate-800">7d</span>
                    <span className="px-2 py-0.5 rounded-md cursor-pointer text-gray-500">30d</span>
                  </div>
                </div>

                <div className="bg-[#2E313F] text-white py-2 px-4 rounded-full inline-flex mb-3">
                  <span className="text-sm font-sans font-bold">Overall Good Quality</span>
                </div>

                <div className="bg-[#F6DAB8] rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-3 text-xs font-sans font-bold text-slate-700">
                    <button className="p-1 hover:bg-slate-50 rounded-lg"><ChevronLeft size={14} /></button>
                    <div className="flex gap-2">
                      <select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="bg-white rounded-md px-2 py-0.5 font-sans font-bold text-slate-800 focus:outline-none"
                      >
                        <option value="Sep">Sep</option>
                        <option value="Oct">Oct</option>
                        <option value="Nov">Nov</option>
                      </select>
                      <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                        className="bg-white rounded-md px-2 py-0.5 font-sans font-bold text-slate-800 focus:outline-none"
                      >
                        <option value="2025">2025</option>
                        <option value="2026">2026</option>
                      </select>
                    </div>
                    <button className="p-1 hover:bg-slate-50 rounded-lg"><ChevronRight size={14} /></button>
                  </div>

                  {hasCalendarData ? (
                    <div className="grid grid-cols-7 gap-y-2.5 text-center mt-4">
                    {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                      <span key={day} className="text-[9px] font-mono font-bold text-gray-500">
                        {day}
                      </span>
                    ))}

                    {Array.from({ length: 1 }, (_, i) => (
                      <span key={`off-${i}`} className="text-xs text-transparent">1</span>
                    ))}

                    {calendarDays.map((day) => {
                      const isToday = day === 13;
                      const isHighlight = day === 9;
                      return (
                        <div key={day} className="flex items-center justify-center relative">
                          <span
                            className={`w-7 h-7 flex items-center justify-center text-[10px] font-mono font-semibold rounded-lg ${
                              isToday
                                ? "bg-slate-900 text-white font-bold"
                                : isHighlight
                                ? "bg-[#2E313F] text-white font-bold"
                                : "text-gray-700 hover:bg-slate-50 cursor-pointer"
                            }`}
                          >
                            {day}
                          </span>
                        </div>
                      );
                    })}
                    </div>
                  ) : (
                    <div className="mt-4 bg-white/70 border border-white rounded-xl px-3 py-5 text-center">
                      <p className="text-sm font-semibold text-slate-700">No trend data for this period.</p>
                      <p className="text-xs text-slate-500 mt-1">Try another month to view weekly quality records.</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeFilter === "food" && (
            <motion.div
              key="food-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <h3 className="sg-h3 text-3xl font-display font-black text-slate-900">Weekly Trend</h3>
              <div className="relative border-l-2 border-[#F7935B] pl-5 ml-1 space-y-6">
                <div className="relative">
                  <span className="absolute -left-7 top-0.5 w-3.5 h-3.5 rounded-full bg-[#F7935B] border-2 border-white shadow-xs" />

                  <div className="flex items-center justify-between mb-2">
                    <h4 className="sg-h4 text-2xl leading-none font-display font-black text-slate-900">
                      January 12th
                    </h4>
                    <span className="text-lg text-gray-500 font-sans font-semibold">put in</span>
                  </div>

                  <div className="space-y-2">
                    {renderFoodCard(tomatoIcon, "Tomato", "Needs Attention", "bg-red-500")}
                    {renderFoodCard(broccoliIcon, "Broccoli", "Expiring in 2 Days", "bg-amber-400")}
                    {renderFoodCard(salmonIcon, "M&S Beef", "Fresh", "bg-emerald-500")}
                  </div>
                </div>

                <div className="relative">
                  <span className="absolute -left-7 top-0.5 w-3.5 h-3.5 rounded-full bg-[#F7935B] border-2 border-white shadow-xs" />

                  <div className="flex items-center justify-between mb-2">
                    <h4 className="sg-h4 text-2xl leading-none font-display font-black text-slate-900">
                      December 12th
                    </h4>
                    <span className="text-lg text-gray-500 font-sans font-semibold">put in</span>
                  </div>

                  {renderFoodCard(lemonIcon, "Lemon", "Fresh", "bg-emerald-500")}
                </div>
              </div>
            </motion.div>
          )}

          {activeFilter === "auto" && (
            <motion.div
              key="auto-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {[
                {
                  title: "Increased Humidity",
                  detail: "Leafy Mode active for 4 hours",
                  action: "Auto Adjusted",
                  time: "Today, 2:00 AM",
                  status: "adjust"
                },
                {
                  title: "Door Left Open",
                  detail: "Alert sent. User closed door.",
                  action: "Alert Handled",
                  time: "Yesterday, 4:15 PM",
                  status: "alert"
                },
                {
                  title: "Deodorize Cycle",
                  detail: "Routine air cleaning complete",
                  action: "Auto Adjusted",
                  time: "May 20, 11:00 AM",
                  status: "adjust"
                }
              ].map((log, index) => (
                <div
                  key={index}
                  className="bg-white border border-gray-100 rounded-[26px] p-5 text-left relative overflow-hidden flex flex-col justify-between shadow-sm"
                >
                  <div className={`absolute left-0 top-0 bottom-0 w-3 ${
                    log.status === "alert" ? "bg-[#FF5B57]" : "bg-[#FF8F54]"
                  }`} />

                  <div className="pl-2">
                    <div className="flex justify-between items-baseline mb-1">
                      <h4 className="sg-h4 text-2xl leading-none font-display font-black text-slate-900">
                        {log.title}
                      </h4>
                      <span className="text-xs text-gray-400 font-sans font-semibold">{log.time}</span>
                    </div>

                    <p className="text-sm text-gray-700 mb-3">
                      {log.detail}
                    </p>

                    <div className={`flex items-center gap-1.5 text-base font-sans font-bold ${
                      log.status === "alert" ? "text-[#C84A46]" : "text-[#456FB0]"
                    }`}>
                      {log.status === "alert" ? <AlertTriangle size={16} /> : <Check size={16} />}
                      <span>{log.action}</span>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
