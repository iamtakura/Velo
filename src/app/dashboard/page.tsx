"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight, Settings as SettingsIcon } from "lucide-react";
import { useBudget } from "@/context/BudgetContext";

const CATEGORIES = [
  { label: "🍔 Food", id: "food" },
  { label: "🚌 Transport", id: "transport" },
  { label: "💡 Bills", id: "bills" },
  { label: "🎬 Entertainment", id: "entertainment" },
  { label: "🛒 Groceries", id: "groceries" },
  { label: "💊 Health", id: "health" },
];

// ── Fade-up animation preset ─────────────────────────────────────────────────
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay, ease: "easeOut" as const },
});

export default function DashboardPage() {
  const {
    transactions,
    dailyBalance,
    weeklyBudget,
    weeklySpent,
    goalName,
    goalAmount,
    addTransaction
  } = useBudget();

  const weeklyPct = Math.min(100, Math.round((weeklySpent / weeklyBudget) * 100));
  const recentTransactions = transactions.slice(0, 3);

  const handleQuickAdd = async (label: string, category: string) => {
    // Quick Add defaults to a $5.00 purchase
    await addTransaction(label, category, 5.00);
  };

  return (
    <div className="min-h-full bg-zinc-950 text-slate-200 px-5 pt-14 flex flex-col gap-8 relative">

      {/* Settings Navigation Link */}
      <Link
        href="/dashboard/settings"
        className="absolute top-4 right-4 p-2.5 rounded-full bg-zinc-900/40 text-zinc-500 hover:text-slate-200 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center border border-zinc-800/30"
        aria-label="Settings"
      >
        <SettingsIcon size={18} />
      </Link>

      {/* ── Goal Anchor ───────────────────────────────────────────────────── */}
      <motion.div {...fadeUp(0)} className="flex items-center justify-center gap-1.5">
        <span className="text-zinc-500 text-sm font-medium tracking-wide uppercase">
          Target
        </span>
        <span className="text-zinc-400 text-sm font-semibold">{goalName}</span>
        <span className="text-zinc-600 text-xs">· ${goalAmount.toLocaleString()}</span>
      </motion.div>

      {/* ── Hero Metric: Safe to Spend ────────────────────────────────────── */}
      <motion.div {...fadeUp(0.08)} className="flex flex-col items-center gap-1">
        <p className="text-zinc-500 text-sm tracking-wide uppercase">Safe to spend today</p>
        <h1 className="text-7xl font-bold tracking-tight text-slate-100 leading-none">
          ${dailyBalance.toFixed(2)}
        </h1>
        <p className="text-zinc-600 text-sm mt-1">
          Saving 20% keeps your goal on track
        </p>
      </motion.div>

      {/* ── Quick-Add Category Chips ──────────────────────────────────────── */}
      <motion.div {...fadeUp(0.16)} className="flex flex-col gap-3">
        <p className="text-zinc-500 text-xs uppercase tracking-wider font-medium">
          Quick Add ($5)
        </p>
        {/* Swipeable row — scrollbar hidden */}
        <div
          className="flex gap-3 overflow-x-auto pb-1"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleQuickAdd(cat.label.substring(2), cat.label)}
              className="flex-shrink-0 h-[44px] px-5 bg-zinc-900 border border-zinc-800 rounded-full text-sm font-medium text-slate-300 active:bg-zinc-800 active:border-emerald-400/40 transition-colors whitespace-nowrap"
            >
              {cat.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* ── Weekly Progress ───────────────────────────────────────────────── */}
      <motion.div
        {...fadeUp(0.24)}
        className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-300">Weekly Budget</p>
          <span className="text-xs text-zinc-500">
            ${weeklySpent.toFixed(2)} of ${weeklyBudget}
          </span>
        </div>

        {/* Track */}
        <div className="h-2.5 bg-zinc-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-emerald-400 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${weeklyPct}%` }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
          />
        </div>

        <div className="flex items-center justify-between">
          <p className="text-xs text-zinc-500">{weeklyPct}% used</p>
          <p className="text-xs text-emerald-400 font-medium">
            ${Math.max(0, weeklyBudget - weeklySpent).toFixed(2)} left this week
          </p>
        </div>
      </motion.div>

      {/* ── Recent Transactions ───────────────────────────────────────────── */}
      <motion.div {...fadeUp(0.32)} className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-wider font-medium text-zinc-500">
            Recent
          </p>
          <Link href="/dashboard/history" className="flex items-center gap-0.5 text-xs text-zinc-500 hover:text-emerald-400 transition-colors">
            See all <ChevronRight size={12} />
          </Link>
        </div>

        <div className="flex flex-col gap-2">
          {recentTransactions.map((tx, i) => (
            <motion.div
              key={tx.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.08, duration: 0.3, ease: "easeOut" }}
              className="flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-2xl px-4 py-4"
            >
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-slate-200">{tx.label}</span>
                <span className="text-xs text-zinc-500">{tx.category} · {tx.time}</span>
              </div>
              <span className="text-sm font-bold text-slate-300">
                {tx.amount.toFixed(2)}
              </span>
            </motion.div>
          ))}
        </div>
      </motion.div>

    </div>
  );
}
