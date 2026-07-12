"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Trash2 } from "lucide-react";
import { useBudget, Transaction } from "@/context/BudgetContext";

export default function HistoryPage() {
  const { transactions, deleteTransaction } = useBudget();

  const handleDelete = async (id: string) => {
    await deleteTransaction(id);
  };

  // Group transactions by date
  const groupedDates = transactions.reduce((acc, tx) => {
    if (!acc[tx.date]) acc[tx.date] = [];
    acc[tx.date].push(tx);
    return acc;
  }, {} as Record<string, Transaction[]>);

  // Keep the insertion/order of dates predictable
  const dateOrder = ["Today", "Yesterday", "July 10"];
  // Collect any other dates that might dynamically appear
  const dynamicDates = Object.keys(groupedDates).filter(d => !dateOrder.includes(d));
  const allDates = [...dateOrder, ...dynamicDates];
  const displayDates = allDates.filter((d) => groupedDates[d] && groupedDates[d].length > 0);

  return (
    <div className="min-h-full bg-zinc-950 text-slate-200 px-5 pt-14 flex flex-col gap-6">
      
      {/* Page Title */}
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Timeline</h1>
        <p className="text-zinc-500 text-sm">Swipe left on any transaction to delete</p>
      </div>

      <div className="flex flex-col gap-8">
        <AnimatePresence initial={false}>
          {transactions.length > 0 ? (
            displayDates.map((date) => {
              const dayTxs = groupedDates[date] || [];
              const totalSpent = dayTxs.reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

              return (
                <div key={date} className="flex flex-col gap-2">
                  {/* Sticky Header Group */}
                  <div className="flex items-center justify-between sticky top-0 bg-zinc-950/80 backdrop-blur-md py-2 z-10">
                    <span className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">
                      {date}
                    </span>
                    <span className="text-zinc-500 text-xs font-semibold">
                      Spent: ${totalSpent.toFixed(2)}
                    </span>
                  </div>

                  {/* Transaction Rows */}
                  <div className="flex flex-col">
                    <AnimatePresence initial={false}>
                      {dayTxs.map((tx) => {
                        const emoji = tx.category.split(" ")[0] || "💰";
                        const cleanCategory = tx.category.replace(emoji, "").trim();

                        return (
                          <motion.div
                            key={tx.id}
                            layout
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ type: "spring", stiffness: 500, damping: 40 }}
                            className="relative overflow-hidden rounded-2xl mb-3"
                          >
                            {/* Red Slide Action Underlay */}
                            <div className="absolute inset-0 bg-red-650 flex items-center justify-end px-6 rounded-2xl">
                              <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                whileInView={{ scale: 1, opacity: 1 }}
                                className="text-white flex items-center gap-2"
                              >
                                <Trash2 size={20} />
                                <span className="text-xs font-bold uppercase tracking-wider">Delete</span>
                              </motion.div>
                            </div>

                            {/* Draggable Foreground Row (Z-index 10) */}
                            <motion.div
                              drag="x"
                              dragDirectionLock
                              dragConstraints={{ left: -100, right: 0 }}
                              dragElastic={{ left: 0.15, right: 0 }}
                              onDragEnd={(_, info) => {
                                // If swiped past threshold (-75px), delete
                                if (info.offset.x < -75) {
                                  handleDelete(tx.id);
                                }
                              }}
                              className="relative bg-zinc-900 border border-zinc-800 rounded-2xl px-4 py-4 flex items-center justify-between z-10 cursor-grab active:cursor-grabbing select-none"
                            >
                              <div className="flex items-center gap-4">
                                {/* Squircle Emoji Container */}
                                <div className="w-11 h-11 bg-zinc-850 rounded-xl flex items-center justify-center text-xl shrink-0">
                                  {emoji}
                                </div>
                                <div className="flex flex-col gap-0.5">
                                  <span className="text-sm font-semibold text-slate-200">
                                    {tx.label}
                                  </span>
                                  <span className="text-xs text-zinc-500">
                                    {cleanCategory} · {tx.time}
                                  </span>
                                </div>
                              </div>
                              <span className="text-sm font-bold text-slate-300">
                                {tx.amount.toFixed(2)}
                              </span>
                            </motion.div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })
          ) : (
            /* Artificial Head Start Empty State */
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col gap-3"
            >
              <div className="flex items-center justify-between py-2">
                <span className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">
                  Timeline Setup
                </span>
                <span className="text-zinc-500 text-xs font-semibold">
                  Spent: $0.00
                </span>
              </div>
              
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl px-4 py-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-zinc-850 rounded-xl flex items-center justify-center text-xl shrink-0">
                    🎯
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-semibold text-slate-200">
                      MacBook Journey Started
                    </span>
                    <span className="text-xs text-zinc-500">
                      Timeline initialized
                    </span>
                  </div>
                </div>
                <span className="text-sm font-bold text-emerald-400">
                  $0.00
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
