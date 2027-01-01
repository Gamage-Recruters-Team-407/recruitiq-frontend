import { bookmarkProfiles } from "./demoCandidate";
import { getBookmarkListings } from "./mockJobs";
import { localDay, readBookmarks, savedRows, type Bookmark } from "../utils/savedJobs";

const key = "recruitiq.savedJobs";
const listings = getBookmarkListings();
const defaults = listings.flatMap((job) =>
  job.status === "published" && bookmarkProfiles[job.id]?.saved
    ? [{ id: job.id, savedAt: new Date(job.publishedAt).toISOString() }]
    : [],
);

function snapshot(entries: Bookmark[], today: string, temporary = false) {
  const rows = savedRows(entries, listings, bookmarkProfiles, today);
  return { rows, saved: rows.map(({ job }) => job.id), today, temporary };
}

// A stable server snapshot keeps browser-only storage out of prerendering.
export const serverSnapshot = snapshot([], "");
let current = serverSnapshot;
const listeners = new Set<() => void>();

function update(records: Bookmark[], today: string, persist = true) {
  current = snapshot(records, today, current.temporary);
  if (persist && !current.temporary) {
    try {
      localStorage.setItem(key, JSON.stringify(entries()));
    } catch {
      current = { ...current, temporary: true };
    }
  }
  listeners.forEach((notify) => notify());
}

function entries() {
  return current.rows.map(({ job, savedAt }) => ({ id: job.id, savedAt }));
}

function refresh() {
  const now = new Date();
  const today = localDay(now);
  if (current.temporary) return update(entries(), today);
  try {
    const raw = localStorage.getItem(key);
    const records = readBookmarks(raw, raw === null ? defaults : [], now.toISOString());
    // Existing storage is read-only until an explicit bookmark action.
    update(records, today, raw === null);
  } catch {
    current = snapshot(current.today ? entries() : defaults, today, true);
    listeners.forEach((notify) => notify());
  }
}

function storageChanged(event: StorageEvent) {
  if (event.key === key || event.key === null) refresh();
}

let timer: number;
export function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    refresh();
    window.addEventListener("storage", storageChanged);
    timer = window.setInterval(() => {
      if (current.today !== localDay(new Date())) refresh();
    }, 60000);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      window.removeEventListener("storage", storageChanged);
      window.clearInterval(timer);
    }
  };
}

export function getSnapshot() {
  return current;
}

export function removeSaved(id: string) {
  update(entries().filter((entry) => entry.id !== id), localDay(new Date()));
}

export function toggleSaved(id: string) {
  if (current.saved.includes(id)) return removeSaved(id);
  const now = new Date();
  const today = localDay(now);
  const job = listings.find((entry) => entry.id === id);
  if (job?.status !== "published" || job.closesAt < today) return;
  update([...entries(), { id, savedAt: now.toISOString() }], today);
}

// Restore exactly the original saved timestamp, subject to existing visibility
// and closed-job retention rules. Never overwrite a bookmark re-saved elsewhere.
export function restoreSaved(record: Bookmark): boolean {
  if (current.saved.includes(record.id)) return true;
  const today = localDay(new Date());
  const records = [...entries(), record];
  if (!snapshot(records, today, current.temporary).saved.includes(record.id)) return false;
  update(records, today);
  return current.saved.includes(record.id);
}
