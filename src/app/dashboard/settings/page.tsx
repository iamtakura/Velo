"use client";

import { motion } from "framer-motion";
import { 
  Target, 
  Wallet, 
  Sliders, 
  Download, 
  LogOut, 
  ChevronRight, 
  Sparkles, 
  Flame, 
  PiggyBank 
} from "lucide-react";

interface SettingsRowProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onClick?: () => void;
  isDestructive?: boolean;
}

function SettingsRow({ icon, title, subtitle, onClick, isDestructive }: SettingsRowProps) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between py-4 px-4 bg-zinc-900/50 hover:bg-zinc-900 rounded-2xl transition-all min-h-[44px] group border border-zinc-900/10 hover:border-zinc-800"
    >
      <div className="flex items-center gap-4">
        <div className={`p-2.5 rounded-xl ${
          isDestructive 
            ? "bg-red-500/10 text-red-500" 
            : "bg-zinc-800 text-slate-400 group-hover:text-emerald-400 group-hover:bg-zinc-800/80 transition-colors"
        }`}>
          {icon}
        </div>
        <div className="flex flex-col items-start gap-0.5 text-left">
          <span className={`text-sm font-semibold ${isDestructive ? "text-red-500" : "text-slate-200"}`}>
            {title}
          </span>
          {subtitle && (
            <span className="text-xs text-zinc-500 font-medium">
              {subtitle}
            </span>
          )}
        </div>
      </div>
      {!isDestructive && (
        <ChevronRight size={18} className="text-zinc-600 group-hover:text-slate-300 transition-colors" />
      )}
    </button>
  );
}

export default function SettingsPage() {
  const goalName = "MacBook Pro";
  const streakDays = 12;
  const lifetimeSavings = 148.50;

  return (
    <div className="min-h-full bg-zinc-950 text-slate-200 px-5 pt-14 flex flex-col gap-8 pb-10">
      
      {/* Title */}
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-zinc-500 text-sm">Customise your minimalist budget system</p>
      </div>

      {/* ── 1. The "Head Start" Header (Artificial Head Start) ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-2 gap-4"
      >
        {/* Streak card */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col gap-2 relative overflow-hidden">
          <div className="absolute top-2 right-2 text-orange-500/10">
            <Flame size={48} strokeWidth={1} />
          </div>
          <span className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">
            Active Streak
          </span>
          <div className="flex items-baseline gap-1 mt-1 text-emerald-400 font-bold">
            <span className="text-2xl">{streakDays}</span>
            <span className="text-xs text-emerald-500/80 font-medium">Days</span>
          </div>
        </div>

        {/* Lifetime Savings Card */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col gap-2 relative overflow-hidden">
          <div className="absolute top-2 right-2 text-emerald-400/10">
            <PiggyBank size={48} strokeWidth={1} />
          </div>
          <span className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">
            Total Saved
          </span>
          <div className="flex items-baseline gap-1 mt-1 text-emerald-400 font-bold">
            <span className="text-2xl">${lifetimeSavings.toFixed(0)}</span>
            <span className="text-xs text-emerald-500/80 font-medium">Saved</span>
          </div>
        </div>
      </motion.div>

      {/* ── 2. The "Velo Pro" Premium Paywall Card (Contrast Effect & Loss Aversion) ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.08 }}
        className="relative bg-zinc-900 border border-emerald-400/20 rounded-[24px] p-5 shadow-[0_0_20px_rgba(52,211,153,0.06)] overflow-hidden"
      >
        {/* Sparkles background accent */}
        <div className="absolute top-4 right-4 text-emerald-400/20">
          <Sparkles size={20} className="animate-pulse" />
        </div>

        <span className="bg-emerald-400/10 text-emerald-400 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border border-emerald-400/20 inline-block mb-3">
          Velo Pro
        </span>

        <h3 className="text-lg font-bold text-slate-200 leading-snug">
          Stop leaking money to blind spending. Unlock advanced analytics.
        </h3>

        {/* Dynamic Pricing Anchoring */}
        <div className="mt-4 space-y-1">
          <p className="text-xs text-zinc-400 font-medium">
            Protect your <span className="font-semibold underline text-slate-200">{goalName}</span> timeline for less than the cost of one coffee a month.
          </p>
          <div className="flex items-baseline gap-2 pt-2">
            <span className="text-zinc-500 line-through text-xs font-semibold">
              $60/yr
            </span>
            <span className="text-emerald-400 text-sm font-bold">
              Just $0.16 a day
            </span>
          </div>
        </div>

        {/* Upgrade Button */}
        <button className="w-full py-4 mt-5 bg-emerald-400 hover:bg-emerald-300 text-zinc-950 rounded-xl text-sm font-bold active:scale-[0.98] transition-all flex items-center justify-center gap-2">
          Upgrade to Velo Pro
        </button>
      </motion.div>

      {/* ── 3. Settings Groupings (Whitespace over dividers) ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.16 }}
        className="flex flex-col gap-6"
      >
        {/* Group 1: Your Plan */}
        <div className="flex flex-col gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 px-1">
            Your Plan
          </h4>
          <div className="flex flex-col gap-2">
            <SettingsRow 
              icon={<Target size={18} />} 
              title="Edit Goal" 
              subtitle={`Active: ${goalName}`} 
            />
            <SettingsRow 
              icon={<Wallet size={18} />} 
              title="Adjust Weekly Income" 
              subtitle="Setup default base" 
            />
          </div>
        </div>

        {/* Group 2: Categories */}
        <div className="flex flex-col gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 px-1">
            Categories
          </h4>
          <div className="flex flex-col gap-2">
            <SettingsRow 
              icon={<Sliders size={18} />} 
              title="Manage Universal 5" 
              subtitle="Limit to active pillars" 
            />
          </div>
        </div>

        {/* Group 3: Account */}
        <div className="flex flex-col gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 px-1">
            Account
          </h4>
          <div className="flex flex-col gap-2">
            <SettingsRow 
              icon={<Download size={18} />} 
              title="Export Data" 
              subtitle="CSV format spreadsheet" 
            />
            <SettingsRow 
              icon={<LogOut size={18} />} 
              title="Log Out" 
              isDestructive={true} 
            />
          </div>
        </div>
      </motion.div>

    </div>
  );
}
