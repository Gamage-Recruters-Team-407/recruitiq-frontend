import type { Job } from "../types/job";

export const initialFilters = {
  keyword: "",
  location: "",
  employmentType: "",
  category: "",
};

export function filterJobs(jobs: Job[], filters: typeof initialFilters) {
  const terms = filters.keyword.trim().toLowerCase().split(/\s+/);

  return jobs.filter((job) => {
    if (filters.location && job.location !== filters.location) return false;
    if (filters.category && job.category !== filters.category) return false;
    if (filters.employmentType && job.employmentType !== filters.employmentType) {
      return false;
    }

    const text = [
      job.title, job.company, job.location, job.employmentType,
      job.category, ...job.skills, job.description,
    ].join(" ").toLowerCase();

    return terms.every((term) => text.includes(term));
  });
}
