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

export const facets = {
  arrangement: "Work type",
  employmentType: "Job type",
  seniority: "Level",
  experience: "Experience",
  salary: "Salary",
  posted: "Posted",
  category: "Category",
};

export type Facet = keyof typeof facets;
export type Selection = Partial<Record<Facet, string[]>>;

const experience = [
  { label: "0–1 yrs", min: 0, max: 1 },
  { label: "2–4 yrs", min: 2, max: 4 },
  { label: "5+ yrs", min: 5, max: Infinity },
];
const salary = [
  { label: "Under 100k", min: 0, max: 99999 },
  { label: "100k–199k", min: 100000, max: 199999 },
  { label: "200k–299k", min: 200000, max: 299999 },
  { label: "300k+", min: 300000, max: Infinity },
];
const posted = [
  { label: "Today", days: 1 },
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
];

export function choices(jobs: Job[], key: Facet) {
  if (key === "experience") return experience.map((range) => range.label);
  if (key === "salary") return salary.map((range) => range.label);
  if (key === "posted") return posted.map((range) => range.label);
  return [...new Set(jobs.map((job) => job[key]))].sort();
}

function daysBetween(start: string, end: string) {
  return (Date.parse(end) - Date.parse(start)) / 86400000;
}

export function closingSoon(job: Job, today: string) {
  const remaining = daysBetween(today, job.closesAt);
  return remaining >= 0 && remaining <= 7;
}

// Inclusive overlap in whole years and monthly LKR. Posted windows include today.
function matches(job: Job, key: Facet, value: string, today: string) {
  if (key === "posted") {
    const age = daysBetween(job.publishedAt, today);
    return posted.some(({ label, days }) => label === value && age >= 0 && age < days);
  }
  if (key === "experience" || key === "salary") {
    const low = key === "salary" ? job.salaryMin : job.experienceMin;
    const high = key === "salary" ? job.salaryMax : job.experienceMax;
    if (low === undefined || high === undefined) return false;
    return (key === "salary" ? salary : experience).some(
      ({ label, min, max }) => label === value && low <= max && high >= min,
    );
  }
  return job[key] === value;
}

export function refineJobs(jobs: Job[], filters: Selection, today: string) {
  return jobs.filter((job) =>
    (Object.keys(filters) as Facet[]).every((key) => {
      const selected = filters[key];
      return !selected?.length || selected.some((value) => matches(job, key, value, today));
    }),
  );
}

export const sortLabels = {
  match: "Best match (demo)",
  recent: "Newest first",
  closing: "Closing soonest",
  salary: "Highest salary",
};

export type Order = keyof typeof sortLabels;

export function sortJobs(jobs: Job[], order: Order, score: (id: string) => number) {
  return [...jobs].sort((a, b) => {
    switch (order) {
      case "recent": return b.publishedAt.localeCompare(a.publishedAt);
      case "closing": return a.closesAt.localeCompare(b.closesAt);
      case "salary": return (b.salaryMax ?? -1) - (a.salaryMax ?? -1);
      case "match": return score(b.id) - score(a.id);
    }
  });
}
