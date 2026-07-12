"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, List, Plus } from "lucide-react";
import AddExpenseSheet from "./components/AddExpenseSheet";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isHome = pathname === "/dashboard";
  const isHistory = pathname === "/dashboard/history";
  const [isAddOpen, setIsAddOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-zinc-950 flex flex-col">
      {/* Scrollable page content — padded to avoid the nav bar */}
      <main className="flex-1 overflow-y-auto pb-28">{children}</main>

      {/* ── Bottom Navigation Bar ── */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-950 border-t border-zinc-800">
        <div className="relative flex items-center justify-around px-4 pt-3 pb-8">

          {/* LEFT: Home */}
          <Link
            href="/dashboard"
            className="flex flex-col items-center gap-1 min-w-[44px] min-h-[44px] justify-center"
          >
            <Home
              size={24}
              strokeWidth={isHome ? 2.5 : 1.5}
              className={isHome ? "text-emerald-400 fill-emerald-400/20" : "text-zinc-500"}
            />
            <span
              className={`text-xs font-medium ${
                isHome ? "text-emerald-400" : "text-zinc-500"
              }`}
            >
              Home
            </span>
          </Link>

          {/* CENTER: Floating Add button (squircle, overlaps nav top) */}
          <div className="relative -mt-10 flex flex-col items-center">
            <button
              onClick={() => setIsAddOpen(true)}
              className="w-[60px] h-[60px] bg-emerald-400 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-400/30 active:scale-95 transition-transform"
              aria-label="Add expense"
            >
              <Plus size={28} strokeWidth={2.5} className="text-zinc-950" />
            </button>
            <span className="text-xs font-medium text-zinc-500 mt-1">Add</span>
          </div>

          {/* RIGHT: History */}
          <Link
            href="/dashboard/history"
            className="flex flex-col items-center gap-1 min-w-[44px] min-h-[44px] justify-center"
          >
            <List
              size={24}
              strokeWidth={isHistory ? 2.5 : 1.5}
              className={isHistory ? "text-emerald-400" : "text-zinc-500"}
            />
            <span
              className={`text-xs font-medium ${
                isHistory ? "text-emerald-400" : "text-zinc-500"
              }`}
            >
              History
            </span>
          </Link>

        </div>
      </nav>

      {/* Add Expense Sheet */}
      <AddExpenseSheet isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} />
    </div>
  );
}
