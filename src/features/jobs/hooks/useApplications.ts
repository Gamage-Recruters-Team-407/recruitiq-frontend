"use client";

import { useMemo, useSyncExternalStore } from "react";
import { readApplications, seeded, subscribeApplications } from "../services/demoApplications";
import { parseReceipts } from "../services/application";

export function useApplications() {
  const raw = useSyncExternalStore(subscribeApplications, readApplications, () => undefined);
  return useMemo(() => {
    let unavailable = raw === null;
    let records = seeded;
    try { records = seeded.concat(parseReceipts(raw ?? null)); }
    catch { unavailable = true; }
    return { ready: raw !== undefined, unavailable, byJob: new Map(records.map(r => [r.jobId, r])) };
  }, [raw]);
}
