/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import OnboardingFlow, { ScreenState } from "./components/OnboardingFlow";
import Dashboard from "./components/Dashboard";
import { OnboardingData } from "./types";

export default function App() {
  const [onboardingData, setOnboardingData] = useState<OnboardingData | null>(null);
  const [initialStepOverride, setInitialStepOverride] = useState<ScreenState | undefined>(undefined);
  const [resetCounter, setResetCounter] = useState(0); // Forcing re-mount on reset or manual state jump

  useEffect(() => {
    document.title = "SilverGuard — Onboarding Setup";
  }, []);

  const handleOnboardingComplete = (data: OnboardingData) => {
    setOnboardingData(data);
  };

  const handleReset = () => {
    setOnboardingData(null);
    setInitialStepOverride("splash");
    setResetCounter((prev) => prev + 1);
  };

  return (
    <div id="app-root" className="min-h-screen bg-[#F5F2EB]/80 text-gray-800 font-sans flex flex-col items-center justify-center sm:py-6 sm:px-4 relative overflow-hidden">
      
      {/* Dynamic Background subtle elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-orange-400/5 rounded-full filter blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-sky-400/5 rounded-full filter blur-3xl pointer-events-none" />

      {/* Clean Interactive App Canvas (No Phone Graphic Frames, App Standard) */}
      <div id="phone-bezel" className="w-full max-w-[400px] h-screen sm:h-[820px] bg-[#FAF7F2] sm:rounded-[36px] overflow-hidden shadow-2xl flex flex-col relative sm:border sm:border-slate-200/60 transition-all">
        
        {/* Core Content Body (Switches depending on onboardingData state) */}
        <div className="flex-1 w-full relative overflow-hidden flex flex-col">
          {onboardingData ? (
            <Dashboard
              key={`dash-${resetCounter}`}
              onboardingData={onboardingData}
              onReset={handleReset}
            />
          ) : (
            <OnboardingFlow
              key={`flow-${resetCounter}`}
              initialStep={initialStepOverride}
              onComplete={handleOnboardingComplete}
            />
          )}
        </div>

      </div>

    </div>
  );
}
