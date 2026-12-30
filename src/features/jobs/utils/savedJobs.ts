import type { Job } from "../types/job";
import type { demo } from "../services/demoCandidate";

export type Bookmark = { id: string; savedAt: string };
export type SavedListing = Job | Pick<Job, "id" | "closesAt"> & { status: "closed" };

const calendar = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Colombo" });

export function localDay(date: Date) {
  return calendar.format(date);
}

export function readBookmarks(raw: string | null, defaults: Bookmark[], fallbackDate: string) {
  if (raw === null) return defaults;
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return defaults;
    const unique = new Map<string, Bookmark>();
    for (const item of data) {
      const id = typeof item === "string" ? item : item?.id ?? item?.jobId;
      if (typeof id !== "string" || !id.trim()) continue;
      const timestamp = typeof item?.savedAt === "string" ? Date.parse(item.savedAt) : NaN;
      const savedAt = Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : fallbackDate;
      const previous = unique.get(id);
      if (!previous || previous.savedAt < savedAt) unique.set(id, { id, savedAt });
    }
    return [...unique.values()];
  } catch {
    return defaults;
  }
}

export function savedRows(bookmarks: Bookmark[], jobs: SavedListing[], profiles: typeof demo, today: string) {
  return bookmarks.flatMap(({ id, savedAt }) => {
    const job = jobs.find((entry) => entry.id === id);
    if (!job || (job.status !== "published" && job.status !== "closed")) return [];
    const days = (Date.parse(job.closesAt) - Date.parse(today)) / 86400000;
    // A date-only deadline includes the entire closing day in Sri Lanka.
    if (!Number.isFinite(days) || days < -30) return [];
    const closed = job.status === "closed" || days < 0;
    const application = profiles[id]?.application;
    return [{
      job, savedAt, closed, days, application, match: profiles[id]?.match,
      soon: !closed && !application && days <= 7,
    }];
  });
}

export type SavedRow = ReturnType<typeof savedRows>[number];
export const tabs = ["All", "Not applied", "Applied", "Closed"] as const;
export type Tab = typeof tabs[number];
export type Sort = "closing" | "recent" | "match";

export function selectSaved(rows: SavedRow[], tab: Tab, sort: Sort) {
  return rows.filter((row) => {
    if (tab === "All") return true;
    if (row.closed) return tab === "Closed";
    return row.application ? tab === "Applied" : tab === "Not applied";
  }).sort((a, b) => {
    if (sort === "recent") return b.savedAt.localeCompare(a.savedAt);
    if (sort === "match") return (b.match ?? -1) - (a.match ?? -1);
    return Number(a.closed) - Number(b.closed) || a.days - b.days;
  });
}
