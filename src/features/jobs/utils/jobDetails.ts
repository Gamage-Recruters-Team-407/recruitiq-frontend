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

export function verificationLabel(job: Pick<Job, "demoVerification">) {
  return job.demoVerification === "verified" ? "Demo \u00b7 Verified company" : undefined;
}

// Only use named demo results when they account for the entire coverage count.
export function demoRequirements(required: readonly string[], profile?: {
  covered: number;
  matchedRequirements?: readonly string[];
}) {
  const matches = profile?.matchedRequirements;
  if (!matches || matches.length !== profile?.covered ||
      new Set(matches).size !== matches.length ||
      !matches.every((name) => required.includes(name))) return undefined;
  return matches;
}

// Optional text comparison; not an AI evaluation or verified competency.
export function skillMatches(name: string, candidateSkills: readonly string[]) {
  const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, " ");
  const required = normalize(name);
  if (!required) return false;
  return candidateSkills.some((skill) => {
    const candidate = normalize(skill);
    if (!candidate) return false;
    if (candidate === required) return true;
    // Phrase overlap, not arbitrary character substrings (Java vs JavaScript).
    return (required.length >= 4 && ` ${candidate} `.includes(` ${required} `))
      || (candidate.length >= 4 && ` ${required} `.includes(` ${candidate} `));
  });
}
