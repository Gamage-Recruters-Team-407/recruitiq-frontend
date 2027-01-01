import { bookmarkProfiles } from "./demoCandidate";
import { getPublishedJobById } from "./mockJobs";
import { localDay } from "../utils/savedJobs";
import { parseReceipts, prepareReceipt, type ApplicationService, type Receipt } from "./application";

const key = "recruitiq.dev13.demoApplications.v1";
const changed = "recruitiq:demo-application";

export const seeded: Receipt[] = Object.entries(bookmarkProfiles).flatMap(([jobId, profile]) => {
  const job = getPublishedJobById(jobId);
  if (!profile?.application || !job) return [];
  return [{
    jobId, status: profile.application, cvId: "full-stack-v1",
    reference: "APP-2026-" + job.reference,
    submittedAt: job.publishedAt + "T08:00:00.000Z",
  }];
});

export function readApplications() {
  try { return localStorage.getItem(key) ?? "[]"; }
  catch { return null; }
}

export function subscribeApplications(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(changed, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(changed, notify);
  };
}

export const demoApplications: ApplicationService = {
  async submit(jobId, draft) {
    await new Promise(resolve => setTimeout(resolve, 550));
    const save = () => {
      const records = parseReceipts(localStorage.getItem(key));
      const existing = [...seeded, ...records].find(r => r.jobId === jobId);
      const now = new Date();
      const receipt = prepareReceipt(getPublishedJobById(jobId), draft, existing, localDay(now), now);
      if (!existing) {
        // Only synthetic receipt metadata persists. Never store answers or cover notes.
        localStorage.setItem(key, JSON.stringify([...records, receipt]));
        window.dispatchEvent(new Event(changed));
      }
      return receipt;
    };
    return navigator.locks ? navigator.locks.request(key, save) : save();
  },
};
