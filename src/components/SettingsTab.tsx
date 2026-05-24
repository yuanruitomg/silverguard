/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion } from "motion/react";
import {
  User,
  Cpu,
  Shield,
  ChevronRight,
  ChevronLeft,
  Wifi,
  Camera,
  Compass,
  Eye,
  Upload,
  HardDrive,
  Cloud
} from "lucide-react";
import { AppSettings, NotificationFrequency } from "../types";

interface SettingsTabProps {
  onTriggerNotification: (msg: string) => void;
  settings: AppSettings;
  onSettingsChange: React.Dispatch<React.SetStateAction<AppSettings>>;
  onRestoreDefault: () => void;
  key?: React.Key;
}

type SettingsSubSection = "none" | "user" | "device" | "privacy";

export default function SettingsTab({ onTriggerNotification, settings, onSettingsChange, onRestoreDefault }: SettingsTabProps) {
  const [section, setSection] = useState<SettingsSubSection>("none");

  const updateSettings = (patch: Partial<AppSettings>) => {
    onSettingsChange((prev) => ({ ...prev, ...patch }));
  };

  const SectionBack = () => (
    <button
      onClick={() => setSection("none")}
      className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-sans font-semibold text-sm mb-3 cursor-pointer"
    >
      <ChevronLeft size={18} />
      <span>Back to Setting</span>
    </button>
  );

  if (section === "user") {
    return (
      <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} className="h-full">
        <div className="p-4 pb-28 space-y-4">
          <SectionBack />
          <h2 className="sg-h2 text-slate-900">User Settings</h2>

          <div className="bg-white rounded-2xl border border-gray-100 p-3.5 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F58E4B] text-white flex items-center justify-center">
                <User size={18} />
              </div>
              <div>
                <p className="font-bold text-slate-900">Admin Mode</p>
                <p className="text-xs text-slate-500">Enable advanced controls</p>
              </div>
            </div>
            <button
              onClick={() => {
                updateSettings({ adminMode: !settings.adminMode });
                onTriggerNotification(`Admin Mode ${!settings.adminMode ? "Enabled" : "Disabled"}`);
              }}
              className={`w-11 h-6 rounded-full flex items-center p-0.5 transition-all ${
                settings.adminMode ? "bg-[#F58E4B] justify-end" : "bg-gray-200"
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-white" />
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-3.5 shadow-sm space-y-3">
            <h3 className="sg-h3 text-lg">Notifications</h3>
            <div>
              <p className="text-sm font-bold text-slate-700 mb-2">Frequency</p>
              <div className="grid grid-cols-3 gap-2 bg-[#F4D7B8] p-1 rounded-xl">
                {(["low", "medium", "high"] as NotificationFrequency[]).map((level) => (
                  <button
                    key={level}
                    onClick={() => {
                      updateSettings({ notificationFrequency: level });
                      onTriggerNotification(`Notifications frequency set to: ${level}`);
                    }}
                    className={`py-2 rounded-lg text-sm font-bold capitalize ${
                      settings.notificationFrequency === level ? "bg-[#F58E4B] text-white" : "text-slate-600"
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F58E4B] text-white flex items-center justify-center">
                  <Camera size={18} />
                </div>
                <p className="font-bold text-slate-900">Silent Mode</p>
              </div>
              <button
                onClick={() => {
                  updateSettings({ silentMode: !settings.silentMode });
                  onTriggerNotification(`Silent Mode ${!settings.silentMode ? "On" : "Off"}`);
                }}
                className={`w-11 h-6 rounded-full flex items-center p-0.5 transition-all ${
                  settings.silentMode ? "bg-[#F58E4B] justify-end" : "bg-gray-200"
                }`}
              >
                <div className="w-5 h-5 rounded-full bg-white" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="sg-h3 text-lg">Family Members</h3>
            <div className="bg-white rounded-2xl border border-gray-100 p-3 flex items-center gap-3 shadow-sm">
              <div className="w-11 h-11 rounded-full bg-[#F4D7B8] flex items-center justify-center font-bold">Me</div>
              <div>
                <p className="font-bold text-slate-800">Grandpa John</p>
                <p className="text-xs text-slate-500">Primary User</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-3 flex items-center gap-3 shadow-sm opacity-80">
              <div className="w-11 h-11 rounded-full bg-[#EADBC8] flex items-center justify-center font-bold text-slate-600">S</div>
              <div>
                <p className="font-bold text-slate-500">Sarah (Daughter)</p>
                <p className="text-xs text-slate-500">Admin Access</p>
              </div>
            </div>
            <button className="w-full py-3 rounded-2xl border border-dashed border-gray-300 text-slate-500 font-bold">
              + Add Member
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-4">
            <h3 className="sg-h3 text-lg">Climate Preferences</h3>
            <div>
              <div className="flex justify-between text-sm font-bold text-slate-700 mb-1">
                <span>Water Vapour</span>
                <span>{settings.waterVapour}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="90"
                value={settings.waterVapour}
                onChange={(e) => updateSettings({ waterVapour: parseInt(e.target.value, 10) })}
                className="w-full accent-[#F58E4B]"
              />
            </div>
            <div>
              <div className="flex justify-between text-sm font-bold text-slate-700 mb-1">
                <span>Humidity Ratio</span>
                <span>{settings.humidityRatio}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="90"
                value={settings.humidityRatio}
                onChange={(e) => updateSettings({ humidityRatio: parseInt(e.target.value, 10) })}
                className="w-full accent-[#F58E4B]"
              />
            </div>
          </div>

          <button
            onClick={onRestoreDefault}
            className="w-full py-3 rounded-2xl border border-orange-200 bg-orange-50 text-orange-700 font-bold"
          >
            Restore Default Settings
          </button>
        </div>
      </motion.div>
    );
  }

  if (section === "device") {
    return (
      <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} className="h-full">
        <div className="p-4 pb-28 space-y-4">
          <SectionBack />
          <h2 className="sg-h2 text-slate-900">Device Settings</h2>

          <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#F58E4B] text-white flex items-center justify-center">
                <Wifi size={20} />
              </div>
              <div>
                <p className="font-black text-xl text-slate-900">Wi-Fi</p>
                <p className="text-sm text-slate-500">{settings.wifiName}</p>
              </div>
            </div>
            <button
              onClick={() => {
                const name = prompt("Enter new Wi-Fi SSD name:", settings.wifiName);
                if (name) {
                  updateSettings({ wifiName: name });
                  onTriggerNotification(`Wi-Fi network changed to: ${name}`);
                }
              }}
              className="px-4 py-1.5 rounded-xl bg-[#F4D7B8] text-slate-700 font-bold text-sm"
            >
              Change
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#F58E4B] text-white flex items-center justify-center">
                <Camera size={20} />
              </div>
              <div>
                <p className="font-black text-xl text-slate-900">Inside Camera</p>
                <p className="text-sm text-slate-500">Status: {settings.cameraActive ? "Active" : "Off"}</p>
              </div>
            </div>
            <span className={`w-2.5 h-2.5 rounded-full ${settings.cameraActive ? "bg-[#F58E4B]" : "bg-gray-300"}`} />
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#F58E4B] text-white flex items-center justify-center">
                <Compass size={20} />
              </div>
              <div>
                <p className="font-black text-xl text-slate-900">Sensor Calibration</p>
                <p className="text-sm text-slate-500">Re-align sensors for accuracy</p>
              </div>
            </div>
            <button
              onClick={() => onTriggerNotification("⚙️ Initiating automatic calibration sequence.")}
              className="w-full py-2.5 rounded-2xl bg-[#F4D7B8] font-bold text-slate-900"
            >
              Start Calibration
            </button>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-2xl p-6 flex items-center justify-center">
            <div className="w-14 h-14 rounded-full bg-[#F58E4B] text-white flex items-center justify-center">
              <Upload size={26} />
            </div>
          </div>

          <button
            onClick={onRestoreDefault}
            className="w-full py-3 rounded-2xl border border-orange-200 bg-orange-50 text-orange-700 font-bold"
          >
            Restore Default Settings
          </button>
        </div>
      </motion.div>
    );
  }

  if (section === "privacy") {
    return (
      <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} className="h-full">
        <div className="p-4 pb-28 space-y-4">
          <SectionBack />
          <h2 className="sg-h2 text-slate-900">User Settings</h2>

          <div className="bg-[#DDF0FF] rounded-2xl p-3.5 flex gap-3 items-start">
            <div className="w-9 h-9 rounded-full bg-white text-[#6BA8D9] flex items-center justify-center">
              <Shield size={18} />
            </div>
            <p className="text-sm font-semibold text-slate-700">Your privacy is our priority. You can change these settings anytime.</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#F58E4B] text-white flex items-center justify-center">
                <Eye size={20} />
              </div>
              <div>
                <p className="font-black text-xl text-slate-900">Privacy Mode</p>
                <p className="text-sm text-slate-500">Camera {settings.cameraActive ? "Active" : "Off"}</p>
              </div>
            </div>

            <button
              onClick={() => {
                updateSettings({ cameraActive: !settings.cameraActive });
                onTriggerNotification(`Privacy Mode requested! Camera is physical state: ${settings.cameraActive ? "OFF" : "ON"}`);
              }}
              className="w-full text-left rounded-2xl bg-[#F4D7B8] px-4 py-3 text-sm text-slate-700"
            >
              When enabled, the internal camera is physically disconnected and no images are processed.
            </button>
          </div>

          <div className="space-y-2">
            <h3 className="sg-h3 text-lg">Data Handling</h3>

            <button
              onClick={() => {
                updateSettings({ onlyLocal: true });
                onTriggerNotification("Data handling model updated to: Local-Only Profile");
              }}
              className="w-full bg-white rounded-2xl border border-gray-100 p-4 shadow-sm flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#F58E4B] text-white flex items-center justify-center">
                  <HardDrive size={20} />
                </div>
                <div className="text-left">
                  <p className="font-black text-xl text-slate-900">Only Local</p>
                  <p className="text-sm text-slate-500">Data stay on this device</p>
                </div>
              </div>
              <span className={`w-3 h-3 rounded-full ${settings.onlyLocal ? "bg-[#F58E4B]" : "bg-gray-300"}`} />
            </button>

            <button
              onClick={() => {
                updateSettings({ onlyLocal: false });
                onTriggerNotification("Data handling model updated to: Cloud Sync Profile");
              }}
              className="w-full bg-white rounded-2xl border border-gray-100 p-4 shadow-sm flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#F58E4B] text-white flex items-center justify-center">
                  <Cloud size={20} />
                </div>
                <div className="text-left">
                  <p className="font-black text-xl text-slate-900">Upload to Cloud</p>
                  <p className="text-sm text-slate-500">Backup & remote access</p>
                </div>
              </div>
              <span className={`w-3 h-3 rounded-full ${!settings.onlyLocal ? "bg-[#F58E4B]" : "bg-gray-300"}`} />
            </button>
          </div>

          <button
            onClick={onRestoreDefault}
            className="w-full py-3 rounded-2xl border border-orange-200 bg-orange-50 text-orange-700 font-bold"
          >
            Restore Default Settings
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full">
      <div className="p-4 pb-28 space-y-4">
        <h2 className="sg-h2 text-slate-900">General Features</h2>

        {[
          {
            id: "user",
            label: "User Settings",
            desc: "Manage preferences",
            icon: User
          },
          {
            id: "device",
            label: "Device Settings",
            desc: "Manage preferences",
            icon: Cpu
          },
          {
            id: "privacy",
            label: "Privacy",
            desc: "Manage preferences",
            icon: Shield
          },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setSection(item.id as SettingsSubSection)}
            className="w-full bg-white rounded-3xl border border-gray-100 p-4 shadow-sm flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-[#F58E4B] text-white flex items-center justify-center">
                <item.icon size={28} />
              </div>
              <div className="text-left">
                <h4 className="sg-h4 text-lg text-slate-900">{item.label}</h4>
                <p className="text-sm text-slate-600 leading-tight">{item.desc}</p>
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-[#F4D7B8] flex items-center justify-center text-slate-700">
              <ChevronRight size={20} />
            </div>
          </button>
        ))}

        <button
          onClick={onRestoreDefault}
          className="w-full py-3 rounded-2xl border border-orange-200 bg-orange-50 text-orange-700 font-bold"
        >
          Restore Default Settings
        </button>
      </div>
    </motion.div>
  );
}
