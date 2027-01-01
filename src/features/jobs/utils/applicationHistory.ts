import type { Receipt } from "../services/application";
import type { Job } from "../types/job";

export const applicationFilters = ["All", "Applied", "Under review", "Interview"] as const;
export type ApplicationFilter = (typeof applicationFilters)[number];
export type ApplicationSort = "newest" | "oldest" | "job";

export type ApplicationRow = {
  receipt: Receipt;
  job?: Job;
};

export function buildApplicationRows(
  receipts: Iterable<Receipt>,
  lookup: (id: string) => Job | undefined,
): ApplicationRow[] {
  return Array.from(receipts, receipt => ({
    receipt,
    job: lookup(receipt.jobId),
  }));
}

export function countApplications(rows: readonly ApplicationRow[]): Record<ApplicationFilter, number> {
  return rows.reduce<Record<ApplicationFilter, number>>((counts, { receipt }) => {
    counts.All++;
    counts[receipt.status]++;
    return counts;
  }, { All: 0, Applied: 0, "Under review": 0, Interview: 0 });
}

export function selectApplications(
  rows: readonly ApplicationRow[],
  filter: ApplicationFilter,
  search: string,
  sort: ApplicationSort,
): ApplicationRow[] {
  const query = search.trim().toLowerCase();
  return rows.filter(({ receipt, job }) => {
    if (filter !== "All" && receipt.status !== filter) return false;
    return !query || [job?.title, job?.company, receipt.reference]
      .some(value => value?.toLowerCase().includes(query));
  }).sort((a, b) => {
    const dateOrder = Date.parse(b.receipt.submittedAt) - Date.parse(a.receipt.submittedAt);
    const tieBreaker = a.receipt.reference.localeCompare(b.receipt.reference);
    if (sort === "job") {
      return (a.job?.title ?? "Job details unavailable").localeCompare(b.job?.title ?? "Job details unavailable")
        || dateOrder || tieBreaker;
    }
    return (sort === "oldest" ? -dateOrder : dateOrder) || tieBreaker;
  });
}

export function statusLabel(status: Receipt["status"]) {
  return status === "Interview" ? "Interview stage" : status;
}
