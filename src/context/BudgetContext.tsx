"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { get, set } from "idb-keyval";
import { addToSyncQueue, flushSyncQueue, SyncItem } from "@/lib/syncEngine";
import { supabase } from "@/lib/supabase";

export interface Transaction {
  id: string;
  label: string;
  category: string;
  amount: number;
  time: string;
  date: string;
  created_at: string;
}

interface BudgetContextType {
  transactions: Transaction[];
  dailyBalance: number;
  weeklyBudget: number;
  weeklySpent: number;
  goalName: string;
  goalAmount: number;
  addTransaction: (label: string, category: string, amount: number) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  isSyncing: boolean;
}

const BudgetContext = createContext<BudgetContextType | undefined>(undefined);

const LOCAL_TX_KEY = "velo-transactions";

const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: "1", date: "Today", label: "Spotify Premium", category: "Entertainment", amount: -9.99, time: "9:15 AM", created_at: new Date().toISOString() },
  { id: "2", date: "Today", label: "Bus Pass", category: "Transport", amount: -3.50, time: "8:30 AM", created_at: new Date().toISOString() },
  { id: "3", date: "Yesterday", label: "Grocery Run", category: "Groceries", amount: -34.20, time: "6:45 PM", created_at: new Date().toISOString() },
  { id: "4", date: "Yesterday", label: "Blue Bottle Coffee", category: "Food", amount: -6.75, time: "11:20 AM", created_at: new Date().toISOString() },
  { id: "5", date: "July 10", label: "Electric Bill", category: "Bills", amount: -85.00, time: "4:00 PM", created_at: new Date().toISOString() },
];

export function BudgetProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const goalName = "MacBook Pro";
  const goalAmount = 1200;
  const weeklyBudget = 200;
  const initialDailySafeToSpend = 42.50;

  // 1. Initial mount load (from IndexedDB or fallback to mock)
  useEffect(() => {
    async function loadLocalData() {
      try {
        const cached = await get<Transaction[]>(LOCAL_TX_KEY);
        if (cached && cached.length > 0) {
          setTransactions(cached);
        } else {
          setTransactions(INITIAL_TRANSACTIONS);
          await set(LOCAL_TX_KEY, INITIAL_TRANSACTIONS);
        }
      } catch (error) {
        console.error("Failed to load local cached transactions:", error);
        setTransactions(INITIAL_TRANSACTIONS);
      }

      // Initial Sync Flush
      triggerSync();
    }

    async function hydrateOnboardingData() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const pendingDataStr = localStorage.getItem("velo_onboarding_pending_data");
        if (pendingDataStr) {
          const data = JSON.parse(pendingDataStr);
          
          // Hydrate dynamic goal and user data to Supabase
          const { error: userError } = await supabase.from("users").upsert({
            id: session.user.id,
            email: session.user.email,
            income_amount: data.incomeAmount,
            income_frequency: data.incomeFrequency,
          });
          if (userError) console.error("Error hydrating user profile:", userError.message);

          const { error: goalError } = await supabase.from("goals").insert({
            user_id: session.user.id,
            name: data.goalName,
            amount: data.goalAmount,
          });
          if (goalError) console.error("Error hydrating goal:", goalError.message);

          localStorage.removeItem("velo_onboarding_pending_data");
          console.log("Onboarding data successfully hydrated to Supabase!");
        }
      } catch (e) {
        console.error("Failed to hydrate pending onboarding data:", e);
      }
    }

    loadLocalData();
    hydrateOnboardingData();

    // 2. Setup online sync trigger listener
    if (typeof window !== "undefined") {
      const handleOnline = () => {
        console.log("Network online. Triggering sync flush...");
        triggerSync();
      };
      window.addEventListener("online", handleOnline);
      return () => {
        window.removeEventListener("online", handleOnline);
      };
    }
  }, []);

  const triggerSync = async () => {
    setIsSyncing(true);
    try {
      await flushSyncQueue();
    } catch (e) {
      console.error("Background sync failed:", e);
    } finally {
      setIsSyncing(false);
    }
  };

  // Add a transaction (with Optimistic UI updates)
  const addTransaction = async (label: string, category: string, amount: number) => {
    const tempId = typeof crypto !== "undefined" && crypto.randomUUID 
      ? crypto.randomUUID() 
      : Math.random().toString(36).substring(2, 9);
    
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    
    // Create new item
    const newTx: Transaction = {
      id: tempId,
      label,
      category,
      amount: -Math.abs(amount), // Always negative for expenses
      time: timeString,
      date: "Today",
      created_at: now.toISOString(),
    };

    // Optimistic Update: instantly add to UI state
    const updated = [newTx, ...transactions];
    setTransactions(updated);
    
    // Save to local persistence
    try {
      await set(LOCAL_TX_KEY, updated);
    } catch (e) {
      console.error("Failed to persist transaction locally:", e);
    }

    // Queue mutation for backend sync
    const syncItem: SyncItem = {
      id: newTx.id,
      label: newTx.label,
      category: newTx.category,
      amount: newTx.amount,
      time: newTx.time,
      date: newTx.date,
      created_at: newTx.created_at,
    };
    await addToSyncQueue(syncItem);

    // Fire flush background sync immediately
    triggerSync();
  };

  // Delete a transaction (with Optimistic UI updates)
  const deleteTransaction = async (id: string) => {
    const updated = transactions.filter((t) => t.id !== id);
    setTransactions(updated);

    try {
      await set(LOCAL_TX_KEY, updated);
    } catch (e) {
      console.error("Failed to persist transaction deletion locally:", e);
    }
  };

  // Calculated Metrics
  // safe to spend today = initialDailySafeToSpend - expenses made today
  const todaySpent = transactions
    .filter((t) => t.date === "Today")
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const dailyBalance = initialDailySafeToSpend - todaySpent;

  // weekly spent calculation (sum up this week's expenses)
  const weeklySpent = transactions
    .filter((t) => t.date === "Today" || t.date === "Yesterday") // simple mock bounds
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  return (
    <BudgetContext.Provider
      value={{
        transactions,
        dailyBalance,
        weeklyBudget,
        weeklySpent,
        goalName,
        goalAmount,
        addTransaction,
        deleteTransaction,
        isSyncing,
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
}

export function useBudget() {
  const context = useContext(BudgetContext);
  if (!context) {
    throw new Error("useBudget must be used within a BudgetProvider");
  }
  return context;
}
