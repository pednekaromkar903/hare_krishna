import { Incident } from "../types";

const QUEUE_KEY = 'resqnet_offline_queue';

export interface QueuedIncident extends Partial<Incident> {
  queuedAt: number;
}

export function getOfflineQueue(): QueuedIncident[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function queueIncident(incident: Partial<Incident>) {
  if (typeof window === 'undefined') return;
  try {
    const queue = getOfflineQueue();
    queue.push({ ...incident, queuedAt: Date.now() });
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
    console.log(`⚠️ Offline Mode: Queued incident locally. Current queue size: ${queue.length}`);
  } catch (e) {
    console.error("❌ LocalStorage queue write error:", e);
  }
}

export function clearOfflineQueue() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(QUEUE_KEY);
  } catch { {} }
}

export async function flushQueue(
  addIncidentCallback: (incident: QueuedIncident) => Promise<unknown>
) {
  if (typeof window === 'undefined') return;
  const queue = getOfflineQueue();
  if (queue.length === 0) return;

  console.log(`🌐 Connection Restored! Syncing ${queue.length} locally queued incidents...`);
  
  const successfullySynced: QueuedIncident[] = [];
  
  for (const incident of queue) {
    try {
      await addIncidentCallback(incident);
      successfullySynced.push(incident);
    } catch (error) {
      console.error("❌ Failed to flush incident, keeping in queue:", error);
    }
  }

  // Remove successfully synced items from queue
  const remainingQueue = getOfflineQueue().filter(
    item => !successfullySynced.some(s => s.queuedAt === item.queuedAt)
  );

  if (remainingQueue.length === 0) {
    clearOfflineQueue();
  } else {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(remainingQueue));
  }
  
  console.log(`✅ Flushed ${successfullySynced.length} incidents to database.`);
}
