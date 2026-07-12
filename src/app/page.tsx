"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase";

export default function VeloOnboarding() {
  const [step, setStep] = useState(1);
  const [goalName, setGoalName] = useState("");
  const [goalAmount, setGoalAmount] = useState("");
  const [incomeAmount, setIncomeAmount] = useState("");
  const [incomeFrequency, setIncomeFrequency] = useState("Month");
  
  const handleGoogleSignIn = async () => {
    // 1. Save onboarding data to localStorage
    const pendingData = {
      goalName,
      goalAmount: parseFloat(goalAmount) || 0,
      incomeAmount: parseFloat(incomeAmount) || 0,
      incomeFrequency,
    };
    localStorage.setItem("velo_onboarding_pending_data", JSON.stringify(pendingData));

    // 2. Trigger Supabase Google OAuth sign in
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      console.error("Error signing in with Google:", error.message);
    }
  };

  // Reciprocity Calculation: Calculate weeks to hit goal based on a default 20% savings rate
  const calculateWeeks = () => {
    const weeklyIncome = incomeFrequency === "Month" 
      ? parseFloat(incomeAmount) / 4.33 
      : parseFloat(incomeAmount);
    const weeklySavings = weeklyIncome * 0.2; // Assuming they can save 20%
    const weeks = Math.ceil(parseFloat(goalAmount) / weeklySavings);
    return isNaN(weeks) || !isFinite(weeks) ? 0 : weeks;
  };

  const handleCalculate = () => {
    setStep(3); // Trigger the Setup Illusion
    setTimeout(() => setStep(4), 2000); // Move to Registration Wall after 2 seconds
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-slate-200 flex flex-col justify-center px-6 font-sans">
      <AnimatePresence mode="wait">
        
        {/* STEP 1: THE DREAM (IKEA Effect) */}
        {step === 1 && (
          <motion.div 
            key="step1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col gap-6"
          >
            <h1 className="text-4xl font-bold leading-tight">
              What are you <br />
              <span className="text-emerald-400">saving for?</span>
            </h1>
            
            <input 
              type="text" 
              placeholder="e.g. MacBook Pro" 
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 text-2xl focus:outline-none focus:border-emerald-400 transition-colors w-full"
            />
            
            <div className="relative">
              <span className="absolute left-5 top-5 text-2xl text-zinc-500">$</span>
              <input 
                type="number" 
                placeholder="1,200" 
                value={goalAmount}
                onChange={(e) => setGoalAmount(e.target.value)}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 pl-12 text-2xl focus:outline-none focus:border-emerald-400 transition-colors w-full"
              />
            </div>

            <button 
              onClick={() => setStep(2)}
              disabled={!goalName || !goalAmount}
              className="mt-4 bg-emerald-400 text-zinc-950 text-xl font-bold py-5 rounded-2xl disabled:opacity-50 transition-opacity"
            >
              Next
            </button>
          </motion.div>
        )}

        {/* STEP 2: THE FUEL (Frictionless Entry) */}
        {step === 2 && (
          <motion.div 
            key="step2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col gap-6"
          >
            <h1 className="text-4xl font-bold leading-tight">
              How much do you make?
            </h1>
            
            <div className="flex bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden focus-within:border-emerald-400 transition-colors">
              <div className="flex-1 relative">
                <span className="absolute left-5 top-5 text-2xl text-zinc-500">$</span>
                <input 
                  type="number" 
                  placeholder="2,000" 
                  value={incomeAmount}
                  onChange={(e) => setIncomeAmount(e.target.value)}
                  className="bg-transparent p-5 pl-12 text-2xl focus:outline-none w-full"
                />
              </div>
              <select 
                value={incomeFrequency}
                onChange={(e) => setIncomeFrequency(e.target.value)}
                className="bg-zinc-800 text-slate-200 px-4 text-lg border-l border-zinc-700 focus:outline-none appearance-none"
              >
                <option value="Month">/ Month ▾</option>
                <option value="Week">/ Week ▾</option>
              </select>
            </div>

            {incomeAmount && incomeFrequency === "Month" && (
              <p className="text-zinc-500 text-center animate-pulse">
                (That&apos;s about ${(parseFloat(incomeAmount) / 4.33).toFixed(0)} a week)
              </p>
            )}

            <button 
              onClick={handleCalculate}
              disabled={!incomeAmount}
              className="mt-4 bg-emerald-400 text-zinc-950 text-xl font-bold py-5 rounded-2xl disabled:opacity-50 transition-opacity"
            >
              Calculate Timeline
            </button>
          </motion.div>
        )}

        {/* STEP 3: THE SETUP ILLUSION */}
        {step === 3 && (
          <motion.div 
            key="step3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center gap-6"
          >
            <div className="w-16 h-16 border-4 border-zinc-800 border-t-emerald-400 rounded-full animate-spin"></div>
            <h2 className="text-2xl text-zinc-400">Analyzing your {goalName} timeline...</h2>
          </motion.div>
        )}

        {/* STEP 4: THE REVEAL & COMMITMENT (Reciprocity + Head Start) */}
        {step === 4 && (
          <motion.div 
            key="step4"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col gap-6 text-center"
          >
            <p className="text-emerald-400 font-bold uppercase tracking-wider text-sm">Step 3 of 4</p>
            
            <h1 className="text-4xl font-bold leading-tight">
              You can get your <br />
              <span className="text-emerald-400">{goalName}</span> <br />
              in just {calculateWeeks()} weeks.
            </h1>
            
            <p className="text-zinc-400 text-lg mb-8">
              We&apos;ve structured your baseline budget. Save your plan to view your dashboard.
            </p>

            <div className="flex flex-col gap-4">
              <button
                onClick={handleGoogleSignIn}
                className="bg-emerald-400 text-zinc-950 text-xl font-bold py-5 rounded-2xl w-full active:scale-[0.98] transition-transform"
              >
                Save My Plan (Google)
              </button>
              <button className="bg-zinc-800 text-slate-200 text-xl font-bold py-5 rounded-2xl w-full">
                Save with Email
              </button>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
