import { test } from "node:test";
import assert from "node:assert/strict";
import { getPublishedJobs, getPublishedJobById } from "../../src/features/jobs/services/mockJobs.ts";
import { formatDate, formatSalary, formatExperience, similarJobs } from "../../src/features/jobs/utils/jobDetails.ts";

const jobs = getPublishedJobs();
const first = jobs[0];

test("formats the full salary range with currency and period", () => {
  assert.equal(formatSalary(first), "LKR 240,000 – 360,000 / month");
});

test("does not invent missing salary endpoints", () => {
  for (const job of [jobs[4], { ...first, salaryMin: undefined }, { ...first, salaryMax: undefined }]) {
    assert.equal(formatSalary(job), "Salary not disclosed");
  }
});

test("formats ISO calendar days without timezone shifts", () => {
  assert.equal(formatDate("2027-01-01"), "1 Jan 2027");
});

test("formats experience including zero and singular values", () => {
  assert.equal(formatExperience(first), "2 – 5 years");
  assert.equal(formatExperience(jobs[5]), "0 – 1 years");
  assert.equal(formatExperience({ experienceMin: 1, experienceMax: 1 }), "1 year");
});

test("same category ranks first, then shared skills, with deterministic ties", () => {
  const cross = { ...first, id: "cross", category: "Design" };
  const sample = [cross, jobs[2], jobs[6], { ...jobs[2], id: "z" }];
  for (const input of [sample, [...sample].reverse()]) {
    assert.deepEqual(similarJobs(first, input).map((job) => job.id), ["job-7", "job-3", "z"]);
  }
  assert.deepEqual(similarJobs(first, [cross]), [cross]);
});

test("excludes current, unpublished and unrelated jobs", () => {
  assert.deepEqual(similarJobs(first, [
    { ...first }, jobs[4], { ...jobs[2], status: "closed" }, { ...jobs[6], status: "draft" },
  ]), []);
});

test("every published ID and similar link resolves, without changing the dataset", () => {
  const before = structuredClone(jobs);
  assert.equal(jobs.length, 10);
  for (const job of jobs) {
    assert.deepEqual(getPublishedJobById(job.id), job);
    for (const other of similarJobs(job, jobs)) {
      assert.notEqual(other.id, job.id);
      assert.deepEqual(getPublishedJobById(other.id), other);
    }
  }
  assert.deepEqual(jobs, before);
});
