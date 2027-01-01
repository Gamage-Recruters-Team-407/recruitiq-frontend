import { test } from "node:test";
import assert from "node:assert/strict";

import {
  getPublishedJobById,
  getPublishedJobs,
} from "../../src/features/jobs/services/mockJobs.ts";

const baseJob = {
  title: "Designer",
  company: "Example Studio",
  location: "Remote",
  employmentType: "Full-time",
  category: "Design",
  skills: ["Illustration"],
  description: "Create illustrations.",
};

function createJobs() {
  return ["draft", "published", "closed"].map((status, index) => ({
    ...structuredClone(baseJob),
    id: `fixture-${index}`,
    status,
  }));
}

test("Retrieves the full published mock job by ID", () => {
  const job = getPublishedJobById("job-1");
  assert.equal(job.title, "Frontend Engineer");
  assert.deepEqual(job, getPublishedJobs().find((item) => item.id === "job-1"));
});

test("Distinguishes published jobs with similar IDs", () => {
  assert.equal(getPublishedJobById("job-10").title, "Accounts Intern");
  assert.equal(getPublishedJobById("job-1").title, "Frontend Engineer");
});

test("Returns undefined for an unknown ID", () => {
  assert.equal(getPublishedJobById("missing"), undefined);
});

test("Rejects blank IDs even if a record has a blank ID", () => {
  for (const id of ["", "   "]) {
    const jobs = [{ ...baseJob, id, status: "published" }];
    assert.equal(getPublishedJobById(id, jobs), undefined);
  }
});

test("Excludes a matching draft job", () => {
  const jobs = createJobs();
  assert.equal(getPublishedJobById(jobs[0].id, jobs), undefined);
});

test("Excludes a matching closed job", () => {
  const jobs = createJobs();
  assert.equal(getPublishedJobById(jobs[2].id, jobs), undefined);
});

test("Keeps a published job visible among draft and closed jobs", () => {
  const jobs = createJobs();
  assert.deepEqual(getPublishedJobById(jobs[1].id, jobs), jobs[1]);
});

test("Repeated lookups leave the source jobs unchanged", () => {
  const jobs = createJobs();
  const original = structuredClone(jobs);
  for (const job of original) getPublishedJobById(job.id, jobs);
  getPublishedJobById("missing", jobs);
  assert.deepEqual(jobs, original);
});
