/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Plus,
  ChevronLeft,
  X,
  Scan,
  AlertTriangle,
  Check,
  CheckCircle,
  Clock,
  Carrot,
  Beef,
  Milk,
  Soup,
  PlusCircle, RefreshCw
} from "lucide-react";
import { AppSettings, FoodItem } from "../types";
import fridgeReferenceImage from "../assets/home-fridge-reference.png";
import tomatoIcon from "../assets/food-icons/tomato.png";
import salmonIcon from "../assets/food-icons/salmon.png";
import lemonIcon from "../assets/food-icons/lemon.png";
import broccoliIcon from "../assets/food-icons/broccoli.png";

// Dynamic item with stats for popups
interface RichFoodItem extends FoodItem {
  riskStatus: "risk" | "safe" | "warning";
  riskReason?: string;
  sealStatus: "opened" | "sealed";
  freshnessPercent: number;
}

interface FridgeTabProps {
  onTriggerNotification: (msg: string) => void;
  items: RichFoodItem[];
  setItems: React.Dispatch<React.SetStateAction<RichFoodItem[]>>;
  settings: AppSettings;
  key?: React.Key;
}

export default function FridgeTab({ onTriggerNotification, items, setItems, settings }: FridgeTabProps) {
  const [activeItem, setActiveItem] = useState<RichFoodItem | null>(null);
  const [subView, setSubView] = useState<"list" | "add-item">("list");
  const [newItemName, setNewItemName] = useState("");
  const [newItemCategory, setNewItemCategory] = useState<"vegetables" | "meat" | "dairy" | "cooked">("vegetables");
  const [scanningBarcode, setScanningBarcode] = useState(false);
  const [cameraPreviewError, setCameraPreviewError] = useState(false);

  // Custom Adding Item
  const handleAddNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const added: RichFoodItem = {
      id: Date.now().toString(),
      name: newItemName,
      category: newItemCategory,
      expiryDays: newItemCategory === "meat" ? 2 : newItemCategory === "vegetables" ? 5 : 7,
      addedDate: new Date().toISOString().split("T")[0],
      riskStatus: "safe",
      sealStatus: "sealed",
      freshnessPercent: 90,
    };

    setItems([added, ...items]);
    setNewItemName("");
    setSubView("list");
    onTriggerNotification(`Successfully cataloged "${added.name}"!`);
  };

  const startBarcodeSimulation = () => {
    setScanningBarcode(true);
    setTimeout(() => {
      setScanningBarcode(false);
      // Generate some interesting barcode scan result match
      const scannedList = [
        { name: "Organic Blueberries", category: "vegetables" },
        { name: "Whole Organic Cheddar Cheese", category: "dairy" },
        { name: "Marinated Chicken Breasts", category: "meat" }
      ];
      const match = scannedList[Math.floor(Math.random() * scannedList.length)];
      setNewItemName(match.name);
      setNewItemCategory(match.category as any);
      onTriggerNotification(`Barcode Scanned! Matched Product: ${match.name}`);
    }, 2000);
  };

  const getStatusDotColor = (status: "risk" | "safe" | "warning") => {
    if (status === "risk") return "bg-rose-500 shadow-sm shadow-rose-300";
    if (status === "warning") return "bg-amber-400 shadow-sm shadow-amber-300";
    return "bg-emerald-500 shadow-sm shadow-emerald-300";
  };

  const getRiskBadgeStyle = (status: "risk" | "safe" | "warning") => {
    if (status === "risk") {
      return "bg-[#F9D7DA] text-[#C63B45] border border-[#F0B5BC]";
    }
    if (status === "warning") {
      return "bg-[#FCE9C5] text-[#B87916] border border-[#F6D99D]";
    }
    return "bg-[#DDF2DD] text-[#4F9A50] border border-[#BFE6BF]";
  };

  const getCategoryImageRaw = (category: string, name?: string, size: "list" | "modal" = "list") => {
    const lowerName = name?.toLowerCase() || "";
    const isModal = size === "modal";
    const boxClass = isModal ? "w-40 h-40 rounded-[32px]" : "w-11 h-11 rounded-2xl";
    const imgClass = isModal ? "w-34 h-34 object-contain" : "w-9 h-9 object-contain";
    if (lowerName.includes("tomato")) {
      return (
        <div className={`${boxClass} bg-[#F7D9DC] shrink-0 flex items-center justify-center overflow-hidden`}>
          <img src={tomatoIcon} alt="Tomato" className={imgClass} />
        </div>
      );
    }
    if (lowerName.includes("broccoli")) {
      return (
        <div className={`${boxClass} bg-[#DDF3DD] shrink-0 flex items-center justify-center overflow-hidden`}>
          <img src={broccoliIcon} alt="Broccoli" className={imgClass} />
        </div>
      );
    }
    if (lowerName.includes("salmon")) {
      return (
        <div className={`${boxClass} bg-[#D9EFE0] shrink-0 flex items-center justify-center overflow-hidden`}>
          <img src={salmonIcon} alt="Salmon" className={imgClass} />
        </div>
      );
    }
    if (lowerName.includes("lemon")) {
      return (
        <div className={`${boxClass} bg-[#F8F0D5] shrink-0 flex items-center justify-center overflow-hidden`}>
          <img src={lemonIcon} alt="Lemon" className={imgClass} />
        </div>
      );
    }
    const fallbackIconClass = isModal ? "w-16 h-16" : "w-5 h-5";
    return (
      <div className={`${boxClass} bg-orange-100/35 rounded-2xl flex items-center justify-center shrink-0 border border-orange-100/40 text-orange-500`}>
        {category === "vegetables" ? (
          <Carrot className={fallbackIconClass} />
        ) : category === "meat" ? (
          <Beef className={fallbackIconClass} />
        ) : category === "dairy" ? (
          <Milk className={fallbackIconClass} />
        ) : (
          <Soup className={fallbackIconClass} />
        )}
      </div>
    );
  };

  const openItemDetails = (item: RichFoodItem) => {
    setActiveItem(item);
    onTriggerNotification(`Opened details for ${item.name}.`);
  };

  const openAddItemView = () => {
    setSubView("add-item");
    if (!settings.cameraActive) {
      onTriggerNotification("Add Item opened. Camera is off, so barcode scan may be limited.");
    } else {
      onTriggerNotification("Opened Add Item.");
    }
  };

  // Add Item view
  if (subView === "add-item") {
    return (
      <motion.div
        initial={{ opacity: 0, x: 25 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -25 }}
        className="h-full flex flex-col justify-between"
      >
        <div className="p-5 text-left">
          {/* Back button header */}
          <button
            onClick={() => setSubView("list")}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-sans font-semibold text-sm mb-6 cursor-pointer"
          >
            <ChevronLeft size={18} />
            <span>Fridge View</span>
          </button>

          <h2 className="sg-h2 text-2xl font-display font-black text-slate-900 mb-6">
            Add Item
          </h2>

          {/* Barcode scanner mockup box precisely matching layout */}
          <button
            onClick={startBarcodeSimulation}
            disabled={scanningBarcode}
            className="w-full bg-white border border-gray-100 hover:border-gray-200 hover:bg-slate-50 shadow-xs rounded-3xl p-8 flex flex-col items-center justify-center transition-all cursor-pointer mb-6"
          >
            <div className="w-14 h-14 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mb-3">
              {scanningBarcode ? (
                <RefreshCw size={26} className="animate-spin" />
              ) : (
                <Scan size={26} />
              )}
            </div>
            <span className="font-display font-bold text-sm text-slate-800">
              {scanningBarcode ? "Scanning..." : "Scan Barcode"}
            </span>
          </button>

          {/* Divider */}
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-[10px] text-gray-400 font-mono tracking-wider font-semibold uppercase">
              OR
            </span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Type input box matching design perfectly */}
          <form onSubmit={handleAddNewItem} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1.5 font-sans">
                Type Name
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="e.g. Organic Milk"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="flex-1 py-3 px-4 bg-orange-50/20 text-sm rounded-xl border-2 border-orange-200 focus:outline-none focus:border-orange-500 text-slate-800 font-medium placeholder-orange-200/80"
                />

                <button
                  type="submit"
                  className="w-12 h-12 rounded-xl bg-orange-500 hover:bg-orange-600 text-white flex items-center justify-center cursor-pointer transition-all shrink-0 shadow-sm"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>

            {/* Quick type categorization slider */}
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1.5 font-sans">
                Select Category
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: "vegetables", label: "Veg", emoji: "🍅" },
                  { id: "meat", label: "Meat", emoji: "🥩" },
                  { id: "dairy", label: "Dairy", emoji: "🥛" },
                  { id: "cooked", label: "Meal", emoji: "🍲" },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setNewItemCategory(cat.id as any)}
                    className={`py-3 rounded-xl border text-[10px] font-sans font-bold flex flex-col items-center justify-center transition-all ${
                      newItemCategory === cat.id
                        ? "bg-[#FFEEDA] border-[#F3913F] text-[#F3913F]"
                        : "bg-white border-gray-100 text-gray-400"
                    }`}
                  >
                    <span className="text-lg mb-1">{cat.emoji}</span>
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </form>
        </div>
      </motion.div>
    );
  }

  // Grouping items by layer exactly like the layout mockup design
  const firstLayerItems = items.filter((i) => i.category === "vegetables");
  const secondLayerItems = items.filter((i) => i.category === "meat");
  const shelfItems = items.filter((i) => i.category === "dairy" || i.category === "cooked");
  const orderedItems = [...firstLayerItems, ...secondLayerItems, ...shelfItems];
  const activeIndex = activeItem ? orderedItems.findIndex((item) => item.id === activeItem.id) : -1;

  return (
    <div className="flex-1 flex flex-col justify-between">
      <div className="p-5 text-left">
        {/* Header Title with Big Plus button precisely matching mockup */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="sg-h2 text-2xl font-display font-black text-[#111111] leading-tight mt-1">
            Fridge View
          </h2>

          <button
            onClick={openAddItemView}
            aria-label="Open Add Item"
            className="w-12 h-12 rounded-full bg-orange-500 hover:bg-orange-600 font-bold flex items-center justify-center text-white cursor-pointer active:scale-95 transition-all shadow-md shadow-orange-500/20"
          >
            <Plus size={24} strokeWidth={2.5} />
          </button>
        </div>

        {/* Live View Camera container */}
        <div className="w-full aspect-[4/5] bg-[#1a1c20] rounded-3xl overflow-hidden relative border border-slate-800 shadow-lg mb-6 group">
          
          {/* Real simulated colorful ingredients shelf graphic matching image inside */}
          <div
            className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-referrer"
            style={{
              backgroundImage: cameraPreviewError ? "none" : `url(${fridgeReferenceImage})`,
              backgroundBlendMode: "overlay",
              backgroundColor: settings.cameraActive ? "rgba(15, 17, 20, 0.45)" : "rgba(15, 17, 20, 0.7)"
            }}
          >
            {!cameraPreviewError && (
              <img
                src={fridgeReferenceImage}
                alt="Fridge preview"
                className="hidden"
                onError={() => setCameraPreviewError(true)}
              />
            )}
            {cameraPreviewError && (
              <div className="absolute inset-0 z-20 flex items-center justify-center px-5 text-center">
                <p className="text-sm font-semibold text-slate-200 bg-black/40 border border-white/15 px-3 py-2 rounded-xl">
                  Preview unavailable. You can still manage items below.
                </p>
              </div>
            )}
            {!settings.cameraActive && (
              <div className="absolute inset-0 z-30 bg-black/35 flex items-center justify-center">
                <span className="text-xs font-sans font-bold text-white bg-black/55 px-3 py-1.5 rounded-full border border-white/15">
                  Camera Off (Privacy Mode)
                </span>
              </div>
            )}
            {/* Bottom Info Overlay precisely matching the user upload screenshot */}
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between z-20">
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping absolute" />
                  <span className="w-2 h-2 rounded-full bg-emerald-500 relative" />
                  <span className="text-[11px] font-display font-black text-white tracking-wider uppercase drop-shadow-sm">
                    LIVE VIEW
                  </span>
                </div>
                <p className="text-[9px] text-gray-300 font-sans font-medium mt-0.5 drop-shadow-sm">
                  Last scan: 2 mins ago
                </p>
              </div>

              <button
                onClick={openAddItemView}
                aria-label="Open Add Item from live view"
                className="w-12 h-12 rounded-full bg-[#F3913F] text-white flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-all shadow-md"
              >
                <Plus size={24} strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </div>

        {/* Crisper Drawer section matching design perfectly */}
        <div className="space-y-5">
          <div>
            <h3 className="sg-h3 text-base font-display font-black text-slate-900 leading-tight">
              Crisper Drawer
            </h3>
            <span className="text-xs font-sans text-gray-400 font-bold">First layer</span>

            <div className="space-y-2 mt-2.5">
              {firstLayerItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => openItemDetails(item)}
                  className="bg-white border border-gray-100 p-2.5 pl-3.5 pr-3.5 rounded-2xl flex items-center justify-between shadow-sm cursor-pointer hover:border-gray-200 transition-all text-left"
                >
                  <div className="flex items-center gap-3">
                    {getCategoryImageRaw(item.category, item.name)}
                    <div>
                      <h4 className="sg-h4 font-heading font-black text-[15px] text-gray-900 leading-none">
                        {item.name}
                      </h4>
                      <span className={`text-[11px] font-sans mt-1 block ${item.riskStatus === "risk" ? "text-gray-700" : "text-gray-500"}`}>
                        {item.riskStatus === "risk" ? "Needs Attention" : item.expiryDays === 2 ? "Expiring in 2 Days" : "Fresh"}
                      </span>
                    </div>
                  </div>
                  <span className={`w-5 h-5 rounded-full ${getStatusDotColor(item.riskStatus)}`} />
                </div>
              ))}
              {firstLayerItems.length === 0 && (
                <div className="bg-white border border-dashed border-gray-200 px-4 py-3 rounded-2xl">
                  <p className="text-sm text-slate-500 font-medium">No vegetable items yet.</p>
                </div>
              )}
            </div>
          </div>

          <div>
            <span className="text-xs font-sans text-gray-400 font-bold font-display">Second layer</span>
            <div className="space-y-2 mt-2">
              {secondLayerItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => openItemDetails(item)}
                  className="bg-white border border-gray-100 p-2.5 pl-3.5 pr-3.5 rounded-2xl flex items-center justify-between shadow-sm cursor-pointer hover:border-gray-200 transition-all text-left"
                >
                  <div className="flex items-center gap-3">
                    {getCategoryImageRaw(item.category, item.name)}
                    <div>
                      <h4 className="sg-h4 font-heading font-black text-[15px] text-gray-900 leading-none">
                        {item.name}
                      </h4>
                      <span className="text-[11px] font-sans text-gray-500 mt-1 block capitalize">
                        {item.riskStatus === "safe" ? "Fresh" : "Needs Attention"}
                      </span>
                    </div>
                  </div>
                  <span className={`w-5 h-5 rounded-full ${getStatusDotColor(item.riskStatus)}`} />
                </div>
              ))}
              {secondLayerItems.length === 0 && (
                <div className="bg-white border border-dashed border-gray-200 px-4 py-3 rounded-2xl">
                  <p className="text-sm text-slate-500 font-medium">No meat items yet.</p>
                </div>
              )}
            </div>
          </div>

          <div>
            <h3 className="sg-h3 text-base font-display font-black text-slate-900 leading-tight">
              Door Shelf
            </h3>
            <div className="space-y-2 mt-2">
              {shelfItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => openItemDetails(item)}
                  className="bg-white border border-gray-100 p-2.5 pl-3.5 pr-3.5 rounded-2xl flex items-center justify-between shadow-sm cursor-pointer hover:border-gray-200 transition-all text-left"
                >
                  <div className="flex items-center gap-3">
                    {getCategoryImageRaw(item.category, item.name)}
                    <div>
                      <h4 className="sg-h4 font-heading font-black text-[15px] text-gray-900 leading-none">
                        {item.name}
                      </h4>
                      <span className="text-[11px] font-sans text-gray-500 mt-1 block capitalize">
                        {item.riskStatus === "safe" ? "Fresh" : "Warning"}
                      </span>
                    </div>
                  </div>
                  <span className={`w-5 h-5 rounded-full ${getStatusDotColor(item.riskStatus)}`} />
                </div>
              ))}
              {shelfItems.length === 0 && (
                <div className="bg-white border border-dashed border-gray-200 px-4 py-3 rounded-2xl">
                  <p className="text-sm text-slate-500 font-medium">No shelf items yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Item details modal popup precisely matching Tomato/Salmon screens in layout */}
      <AnimatePresence>
        {activeItem && (
          <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="w-full max-w-[360px] bg-[#F4F5F7] rounded-[32px] p-5 shadow-2xl text-left relative"
            >
              <button
                onClick={() => setActiveItem(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-gray-50 text-gray-400 hover:text-gray-900 cursor-pointer"
              >
                <X size={16} />
              </button>

              {/* High quality food Illustration representation */}
              <div className="flex flex-col items-center text-center mt-2">
                <div className="w-64 h-64 bg-[#E8E9EF] rounded-[44px] flex items-center justify-center mb-5 overflow-hidden">
                  {getCategoryImageRaw(activeItem.category, activeItem.name, "modal")}
                </div>

                <h3 className="sg-h3 font-display font-black text-4xl leading-none text-slate-900">
                  {activeItem.name}
                </h3>

                {/* Badges row */}
                <div className="flex gap-3 mt-3">
                  <span className={`px-4 py-1 rounded-full text-base font-sans font-semibold ${getRiskBadgeStyle(activeItem.riskStatus)}`}>
                    {activeItem.riskStatus === "risk" ? "Risk" : activeItem.riskStatus === "warning" ? "Warning" : "Fresh"}
                  </span>

                  <span className="px-4 py-1 rounded-full text-base font-sans font-semibold bg-white border border-gray-300 text-gray-500 capitalize">
                    {activeItem.sealStatus === "opened" ? "Opened" : "Sealed"}
                  </span>
                </div>
              </div>

              {/* Progress Bar of freshness */}
              <div className="mt-6">
                <div className="flex justify-between items-center mb-1 text-xs">
                  <span className="text-gray-500 font-sans font-semibold">Predicted Freshness</span>
                  <span className="font-mono font-bold text-slate-800">{activeItem.freshnessPercent}%</span>
                </div>
                {/* Horizontal Progress bar */}
                <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      activeItem.freshnessPercent <= 50 ? "bg-[#F3913F]" : "bg-[#19D11A]"
                    }`}
                    style={{ width: `${activeItem.freshnessPercent}%` }}
                  />
                </div>
                <span className="text-[10px] text-gray-400 font-mono mt-1 block">
                  Expires on 2026-06-05
                </span>
              </div>

              {/* Risk alert box if active */}
              {activeItem.riskStatus === "risk" && (
                <div className="bg-[#F5CBCE] border border-[#E9B0B5] p-3 rounded-2xl flex items-start gap-2.5 mt-5">
                  <AlertTriangle className="w-4.5 h-4.5 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[12px] font-sans font-bold text-[#D22A30] block leading-tight">
                      Risk Detected
                    </span>
                    <p className="text-[11px] text-[#D22A30] mt-0.5 leading-normal">
                      High Humidity detected
                    </p>
                  </div>
                </div>
              )}

              {/* Buttons matching Tomato/Salmon mockup */}
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setActiveItem(null);
                    onTriggerNotification(`Confirmed tracker status for ${activeItem.name}!`);
                  }}
                  className="flex-1 py-3 px-4 bg-[#F3913F] hover:bg-[#E17F2D] text-white font-sans font-bold text-[13px] rounded-2xl text-center cursor-pointer shadow-sm active:scale-95 transition-all"
                >
                  Okay, Got it
                </button>
                <button
                  onClick={() => {
                    setActiveItem(null);
                    setSubView("add-item");
                    setNewItemName(activeItem.name);
                    setNewItemCategory(activeItem.category);
                  }}
                  className="py-3 px-5 bg-[#CFE3F0] hover:bg-[#BFD8E8] text-slate-600 font-sans font-semibold text-[13px] rounded-2xl text-center cursor-pointer active:scale-95 transition-all"
                >
                  Edit
                </button>
              </div>

              <div className="flex items-center justify-between mt-3 gap-3">
                <button
                  onClick={() => {
                    if (activeIndex <= 0) return;
                    const prevItem = orderedItems[activeIndex - 1];
                    setActiveItem(prevItem);
                    onTriggerNotification(`Switched to previous item: ${prevItem.name}.`);
                  }}
                  disabled={activeIndex <= 0}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-slate-700 font-semibold disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  onClick={() => {
                    if (activeIndex < 0 || activeIndex >= orderedItems.length - 1) return;
                    const nextItem = orderedItems[activeIndex + 1];
                    setActiveItem(nextItem);
                    onTriggerNotification(`Switched to next item: ${nextItem.name}.`);
                  }}
                  disabled={activeIndex < 0 || activeIndex >= orderedItems.length - 1}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-slate-700 font-semibold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
