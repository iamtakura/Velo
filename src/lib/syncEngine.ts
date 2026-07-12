import { get, set } from "idb-keyval";
import { supabase } from "./supabase";

const QUEUE_KEY = "velo-sync-queue";

export interface SyncItem {
  id: string;
  label: string;
  category: string;
  amount: number;
  time: string;
  date: string;
  created_at: string;
}

// Helper to retrieve the current offline sync queue
export async function getSyncQueue(): Promise<SyncItem[]> {
  try {
    const queue = await get<SyncItem[]>(QUEUE_KEY);
    return queue || [];
  } catch (error) {
    console.error("Failed to read from IndexedDB sync queue:", error);
    return [];
  }
}

// Save the sync queue back to IndexedDB
export async function saveSyncQueue(queue: SyncItem[]): Promise<void> {
  try {
    await set(QUEUE_KEY, queue);
  } catch (error) {
    console.error("Failed to save to IndexedDB sync queue:", error);
  }
}

// Add a transaction item to the offline sync queue
export async function addToSyncQueue(item: SyncItem): Promise<void> {
  const queue = await getSyncQueue();
  queue.push(item);
  await saveSyncQueue(queue);
}

// Sync execution worker
export async function flushSyncQueue(): Promise<void> {
  // If Supabase client is not configured or we are offline, exit early
  if (!supabase) {
    console.warn("Supabase is not configured. Sync queue remains offline.");
    return;
  }

  if (typeof window !== "undefined" && !window.navigator.onLine) {
    console.log("App is offline. Postponing sync flush.");
    return;
  }

  const queue = await getSyncQueue();
  if (queue.length === 0) return;

  console.log(`Starting sync flush for ${queue.length} items...`);
  const remainingItems: SyncItem[] = [];

  for (const item of queue) {
    try {
      // Map to database schema
      const { error, status } = await supabase.from("expenses").insert({
        id: item.id,
        label: item.label,
        category: item.category,
        amount: item.amount,
        created_at: item.created_at,
      });

      if (error) {
        // If it is a network status error (0 or offline), throw to keep in queue
        if (status === 0 || !window.navigator.onLine) {
          throw new Error("Network offline");
        }
        console.error(`Database rejected item ${item.id}:`, error.message);
        // Structural errors (e.g. invalid columns) shouldn't block the queue forever, but let's keep it clean
      } else {
        console.log(`Successfully synced item: ${item.id}`);
      }
    } catch (err) {
      console.warn(`Postponing sync for item ${item.id} due to network error:`, err);
      remainingItems.push(item);
    }
  }

  // Update queue with unsynced items
  await saveSyncQueue(remainingItems);
  console.log(`Sync flush complete. Unsynced items remaining: ${remainingItems.length}`);
}
