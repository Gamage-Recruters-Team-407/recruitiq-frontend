import { test } from "node:test";
import assert from "node:assert/strict";
import { getPublishedJobs } from "../../src/features/jobs/services/mockJobs.ts";
import { demo, demoScore } from "../../src/features/jobs/services/demoCandidate.ts";
import {
  choices, closingSoon, refineJobs, sortJobs,
} from "../../src/features/jobs/utils/filterJobs.ts";

const jobs = getPublishedJobs();
const today = "2026-12-29";
const ids = (filters) => refineJobs(jobs, filters, today).map((job) => job.id);

test("references are unique and identify the employer", () => {
  assert.equal(new Set(jobs.map((job) => job.reference)).size, jobs.length);
  for (const job of jobs) {
    assert.match(job.reference, /^[A-Z]{2}-\d{4}$/);
    assert.equal(job.companyInitials, job.reference.slice(0, 2));
  }
});

test("all job detail sections are populated and skills agree", () => {
  for (const job of jobs) {
    assert.ok(job.openings > 0);
    for (const list of [job.responsibilities, job.qualifications, job.benefits, job.mustHave, job.niceToHave]) {
      assert.ok(list.length && list.every((item) => item.trim()));
    }
    assert.deepEqual([...job.mustHave, ...job.niceToHave].sort(), [...job.skills].sort());
  }
});

test("salaries are consistently monthly LKR with ordered endpoints or both absent", () => {
  for (const job of jobs) {
    assert.equal(job.currency, "LKR");
    assert.equal(job.payPeriod, "month");
    if (job.salaryMin === undefined) assert.equal(job.salaryMax, undefined);
    else assert.ok(job.salaryMin > 0 && job.salaryMin <= job.salaryMax);
  }
});

test("experience ranges are ordered and nonnegative", () => {
  for (const job of jobs) assert.ok(job.experienceMin >= 0 && job.experienceMin <= job.experienceMax);
});

test("calendar dates are valid and jobs are open on the fixture date", () => {
  for (const job of jobs) {
    for (const day of [job.publishedAt, job.closesAt]) {
      assert.equal(new Date(day).toISOString().slice(0, 10), day);
    }
    assert.ok(job.publishedAt <= today && today < job.closesAt);
  }
});

test("demo fixtures refer to published jobs and stay separate", () => {
  assert.deepEqual(Object.keys(demo).sort(), jobs.map((job) => job.id).sort());
  for (const job of jobs) {
    const profile = demo[job.id];
    assert.ok(profile.covered >= 0 && profile.covered <= job.mustHave.length);
    for (const key of Object.keys(profile)) assert.ok(!(key in job));
  }
});

test("demo percentages are within bounds", () => {
  for (const { match } of Object.values(demo)) assert.ok(match >= 0 && match <= 100);
});

test("arrangement matches remote jobs", () => {
  assert.deepEqual(ids({ arrangement: ["Remote"] }), ["job-3", "job-6", "job-9"]);
});

test("multiple employment types use OR", () => {
  assert.deepEqual(ids({ employmentType: ["Contract", "Part-time"] }), ["job-2", "job-3", "job-8", "job-9"]);
});

test("seniority selects interns", () => {
  assert.deepEqual(ids({ seniority: ["Intern"] }), ["job-6", "job-10"]);
});

test("experience includes the upper boundary of a job range", () => {
  assert.deepEqual(ids({ experience: ["5+ yrs"] }), ["job-1", "job-3", "job-7", "job-8"]);
});

test("salary overlaps ranges across band boundaries", () => {
  assert.deepEqual(ids({ salary: ["300k+"] }), ["job-1", "job-7"]);
  assert.deepEqual(ids({ salary: ["200k–299k"] }), ["job-1", "job-3"]);
});

test("undisclosed salaries only appear without salary restrictions", () => {
  assert.equal(ids({ salary: choices(jobs, "salary") }).length, 8);
  assert.equal(ids({ salary: [] }).length, 10);
});

test("seven calendar days include today and exclude future dates", () => {
  const sample = ["2026-12-22", "2026-12-23", today, "2026-12-30"].map((publishedAt) => ({ publishedAt }));
  assert.deepEqual(refineJobs(sample, { posted: ["Last 7 days"] }, today), sample.slice(1, 3));
  assert.deepEqual(ids({ posted: ["Today"] }), ["job-6"]);
});

test("closing soon includes today through day seven only", () => {
  for (const [closesAt, expected] of [
    ["2026-12-28", false], [today, true], ["2027-01-05", true], ["2027-01-06", false],
  ]) assert.equal(closingSoon({ closesAt }, today), expected);
});

test("different categories of filters combine with AND", () => {
  assert.deepEqual(ids({ arrangement: ["Remote", "Hybrid"], category: ["IT"], seniority: ["Senior"] }), ["job-7"]);
});

test("incompatible filters return no jobs", () => {
  assert.deepEqual(ids({ employmentType: ["Internship"], seniority: ["Senior"] }), []);
});

test("sorts by demo match, publication, closing and highest disclosed salary", () => {
  for (const [order, first] of [["match", "job-1"], ["recent", "job-6"], ["closing", "job-1"], ["salary", "job-7"]]) {
    assert.equal(sortJobs([...jobs].reverse(), order, demoScore)[0].id, first);
  }
  assert.deepEqual(sortJobs(jobs, "salary", demoScore).slice(-2).map((job) => job.id), ["job-5", "job-8"]);
});

test("sorting and filtering preserve caller data", () => {
  const filters = { category: ["Design", "IT"] };
  const before = structuredClone({ jobs, filters, demo });
  refineJobs(jobs, filters, today);
  sortJobs(jobs, "recent", demoScore);
  assert.deepEqual({ jobs, filters, demo }, before);
});
