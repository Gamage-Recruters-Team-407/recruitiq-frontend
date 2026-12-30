
import { test } from "node:test";
import assert from "node:assert/strict";

import {
  filterJobs,
  initialFilters,
} from "../../src/features/jobs/utils/filterJobs.ts";

import {
  getPublishedJobs,
} from "../../src/features/jobs/services/mockJobs.ts";

const jobs = getPublishedJobs();

function search(filters = {}) {
  return filterJobs(jobs, {
    ...initialFilters,
    ...filters,
  });
}

test("Returns all 10 published mock jobs", () => {
  assert.equal(jobs.length, 10);
  assert.ok(jobs.every((job) => job.status === "published"));
});

test("Returns all jobs when filters are empty", () => {
  assert.equal(search().length, 10);
});

test("Searches by job title", () => {
  assert.equal(search({ keyword: "Frontend Engineer" }).length, 1);
});

test("Searches by company name", () => {
  assert.equal(search({ keyword: "Lumofern Labs" }).length, 2);
});

test("Searches by skill", () => {
  assert.equal(search({ keyword: "TypeScript" }).length, 2);
});

test("Keyword search ignores letter case", () => {
  assert.equal(search({ keyword: "REACT" }).length, 1);
});

test("Keyword search handles extra whitespace", () => {
  assert.equal(search({ keyword: "  React  " }).length, 1);
});

test("Filters by location", () => {
  assert.equal(search({ location: "Remote" }).length, 3);
});

test("Filters by employment type", () => {
  assert.equal(search({ employmentType: "Contract" }).length, 2);
});

test("Filters by category", () => {
  assert.equal(search({ category: "Design" }).length, 2);
});

test("Combines employment type and category", () => {
  assert.equal(
    search({
      employmentType: "Part-time",
      category: "Marketing",
    }).length,
    2,
  );
});

test("Combines location, employment type and category", () => {
  const results = search({
    location: "Remote",
    employmentType: "Internship",
    category: "Design",
  });

  assert.equal(results.length, 1);
  assert.equal(results[0].id, "job-6");
});

test("Returns no jobs for unmatched filters", () => {
  assert.equal(
    search({
      location: "Remote",
      employmentType: "Part-time",
      category: "Design",
    }).length,
    0,
  );
});

test("Returns no jobs for unmatched keywords", () => {
  assert.equal(search({ keyword: "xyznonexistent" }).length, 0);
});

test("Repeated filtering does not modify original jobs", () => {
  const original = structuredClone(jobs);

  search({ location: "Remote" });
  search({ employmentType: "Contract" });
  search({ category: "Design" });

  assert.deepEqual(jobs, original);
  assert.equal(search().length, 10);
});
