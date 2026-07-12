import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Delete, AlertOctagon } from "lucide-react";
import { useBudget } from "@/context/BudgetContext";

interface AddExpenseSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddExpenseSheet({
  isOpen,
  onClose
}: AddExpenseSheetProps) {
  const { dailyBalance, goalName, addTransaction } = useBudget();
  const [amountStr, setAmountStr] = useState("");
  const [category, setCategory] = useState("🍔 Food");
  const [showInterceptor, setShowInterceptor] = useState(false);

  const categories = ["🍔 Food", "🚌 Transport", "💡 Bills", "🎬 Entertainment"];

  const handleKeyPress = (val: string) => {
    if (val === ".") {
      if (amountStr.includes(".")) return;
      if (amountStr === "") {
        setAmountStr("0.");
        return;
      }
    }
    
    // Prevent more than 2 decimal places
    if (amountStr.includes(".")) {
      const [, decimal] = amountStr.split(".");
      if (decimal && decimal.length >= 2) return;
    }

    setAmountStr((prev) => prev + val);
  };

  const handleBackspace = () => {
    setAmountStr((prev) => prev.slice(0, -1));
  };

  const currentAmount = parseFloat(amountStr) || 0;
  const remainingBalance = dailyBalance - currentAmount;
  const isOverBudget = remainingBalance < 0;

  const handleLogExpense = () => {
    if (currentAmount <= 0) return;
    
    // Interception Logic: trigger guilt-trip modal if overspend occurs
    if (currentAmount > dailyBalance) {
      setShowInterceptor(true);
      return;
    }

    executeLog();
  };

  const executeLog = async () => {
    // Strip emoji to use category text for label if needed, or split
    const cleanLabel = category.substring(2).trim();
    await addTransaction(cleanLabel, category, currentAmount);
    
    setAmountStr("");
    setShowInterceptor(false);
    onClose();
  };

  const handleSkipExpense = () => {
    // Smart Default: Skip the expense, clear input and close sheet
    setAmountStr("");
    setShowInterceptor(false);
    onClose();
  };

  // Loss Aversion calculations
  const overBudgetAmount = currentAmount - dailyBalance;
  // Assume baseline daily savings of $12.00
  const dailySavings = 12;
  const delayDays = Math.max(1, Math.ceil(overBudgetAmount / dailySavings));
  const categoryEmoji = category.split(" ")[0] || "💰";

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Bottom Sheet container */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-zinc-950 border-t border-zinc-800 rounded-t-[32px] p-6 z-50 flex flex-col gap-6 shadow-2xl pb-10 relative overflow-hidden"
          >
            {/* Drag Handle Indicator */}
            <div className="flex justify-center w-full">
              <div className="w-12 h-1 bg-zinc-800 rounded-full" />
            </div>

            {/* Display Area (Top Half) */}
            <div className="flex flex-col items-center gap-4 text-center mt-2">
              {/* Active Category Selector (Swipable or chips) */}
              <div className="flex gap-2 overflow-x-auto py-1 max-w-full" style={{ scrollbarWidth: "none" }}>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all min-h-[44px] flex items-center justify-center ${
                      category === cat
                        ? "bg-emerald-400 text-zinc-950"
                        : "bg-zinc-900 text-slate-400 border border-zinc-800"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Amount Display */}
              <div className="flex flex-col gap-1 mt-4">
                <span
                  className={`text-6xl font-bold tracking-tight transition-colors duration-200 ${
                    isOverBudget ? "text-electric-red" : "text-emerald-400"
                  }`}
                >
                  ${currentAmount.toFixed(2)}
                </span>
                
                {/* Live Predictive Balance with Loss Aversion logic */}
                <p
                  className={`text-sm font-medium tracking-wide transition-colors duration-200 ${
                    isOverBudget ? "text-electric-red" : "text-zinc-500"
                  }`}
                >
                  {isOverBudget ? (
                    <span>
                      Puts your <span className="underline font-semibold">{goalName}</span> at risk (Over by ${Math.abs(remainingBalance).toFixed(2)})
                    </span>
                  ) : (
                    `Leaves $${remainingBalance.toFixed(2)} for today`
                  )}
                </p>
              </div>
            </div>

            {/* Numpad (Bottom Half) */}
            <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto w-full mt-4">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                  key={num}
                  onClick={() => handleKeyPress(num.toString())}
                  className="h-16 rounded-2xl bg-zinc-900 hover:bg-zinc-800 active:scale-95 transition-all text-2xl font-semibold text-slate-200 flex items-center justify-center min-h-[44px] min-w-[44px]"
                >
                  {num}
                </button>
              ))}
              <button
                onClick={() => handleKeyPress(".")}
                className="h-16 rounded-2xl bg-zinc-900 hover:bg-zinc-800 active:scale-95 transition-all text-2xl font-semibold text-slate-200 flex items-center justify-center min-h-[44px] min-w-[44px]"
              >
                .
              </button>
              <button
                onClick={() => handleKeyPress("0")}
                className="h-16 rounded-2xl bg-zinc-900 hover:bg-zinc-800 active:scale-95 transition-all text-2xl font-semibold text-slate-200 flex items-center justify-center min-h-[44px] min-w-[44px]"
              >
                0
              </button>
              <button
                onClick={handleBackspace}
                className="h-16 rounded-2xl bg-zinc-900 hover:bg-zinc-800 active:scale-95 transition-all text-slate-400 flex items-center justify-center min-h-[44px] min-w-[44px]"
                aria-label="Delete"
              >
                <Delete size={24} />
              </button>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleLogExpense}
              disabled={currentAmount <= 0}
              className={`w-full py-5 rounded-2xl text-lg font-bold transition-all mt-2 min-h-[44px] flex items-center justify-center ${
                currentAmount > 0
                  ? "bg-emerald-400 text-zinc-950 active:scale-[0.98]"
                  : "bg-zinc-900 text-zinc-600 cursor-not-allowed border border-zinc-800"
              }`}
            >
              Log Expense
            </button>

            {/* Overspend Interceptor Overlay (Guilt-Trip Modal) */}
            <AnimatePresence>
              {showInterceptor && (
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ type: "spring", damping: 25, stiffness: 220 }}
                  className="absolute inset-0 bg-zinc-950/98 shadow-[inset_0_0_100px_rgba(239,68,68,0.15)] flex flex-col justify-between p-6 z-50 rounded-t-[32px] border-t border-red-500/20"
                >
                  {/* Visual atmosphere (Red Warning Siren/Octagon) */}
                  <div className="flex flex-col items-center gap-4 text-center mt-6">
                    <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-electric-red animate-pulse">
                      <AlertOctagon size={32} />
                    </div>
                    
                    <h2 className="text-2xl font-bold text-slate-200">
                      Wait. Are you sure?
                    </h2>
                    
                    {/* Dynamic Loss Aversion copy */}
                    <p className="text-slate-400 text-base leading-relaxed max-w-sm mt-2">
                      Logging this <span className="font-semibold text-slate-200">{categoryEmoji} {category.replace(categoryEmoji, "").trim()}</span> will put you{" "}
                      <span className="text-electric-red font-bold">${overBudgetAmount.toFixed(2)}</span> over budget and delay your{" "}
                      <span className="text-slate-200 font-semibold underline">{goalName}</span> by{" "}
                      <span className="text-electric-red font-bold">{delayDays} {delayDays === 1 ? "day" : "days"}</span>.
                    </p>
                    
                    <p className="text-zinc-600 text-sm mt-4 italic">
                      You&apos;ve been on a 12-day streak. Don&apos;t break it now 😭
                    </p>
                  </div>

                  {/* Interceptor Action Buttons */}
                  <div className="flex flex-col gap-3 w-full pb-4">
                    {/* Primary Action - Skip/Save daily streak (Smart Default) */}
                    <button
                      onClick={handleSkipExpense}
                      className="w-full py-5 rounded-2xl bg-emerald-400 text-zinc-950 text-base font-bold active:scale-[0.98] transition-all min-h-[44px] flex items-center justify-center"
                    >
                      You&apos;re right, I&apos;ll skip it
                    </button>
                    
                    {/* Secondary Action - The Walk of Shame */}
                    <button
                      onClick={executeLog}
                      className="w-full py-2 text-zinc-500 text-xs font-semibold hover:text-red-400 active:scale-95 transition-all min-h-[44px] flex items-center justify-center"
                    >
                      Log it anyway (Delay my goal)
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
