import type { Job } from "../types/job";

const money = new Intl.NumberFormat("en-GB");
const date = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

export function formatDate(value: string) {
  return date.format(new Date(value));
}

export function formatSalary({ salaryMin, salaryMax, currency, payPeriod }: Job) {
  if (salaryMin == null || salaryMax == null) return "Salary not disclosed";
  return `${currency} ${money.format(salaryMin)} – ${money.format(salaryMax)} / ${payPeriod}`;
}

export function formatExperience({ experienceMin: min, experienceMax: max }: Job) {
  const range = min === max ? min : `${min} – ${max}`;
  return `${range} ${max === 1 && min === 1 ? "year" : "years"}`;
}

export function similarJobs(current: Job, jobs: readonly Job[]) {
  const skills = new Set(current.skills);
  return jobs
    .filter((job) => job.status === "published" && job.id !== current.id)
    .map((job) => ({
      job,
      sameCategory: job.category === current.category,
      overlap: job.skills.filter((skill) => skills.has(skill)).length,
    }))
    .filter(({ sameCategory, overlap }) => sameCategory || overlap > 0)
    .sort((a, b) =>
      Number(b.sameCategory) - Number(a.sameCategory) ||
      b.overlap - a.overlap || a.job.id.localeCompare(b.job.id),
    )
    .slice(0, 3)
    .map(({ job }) => job);
}
