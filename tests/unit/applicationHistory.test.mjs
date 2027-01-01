import test from "node:test";
import assert from "node:assert/strict";
import { buildApplicationRows, countApplications, selectApplications, statusLabel } from "../../src/features/jobs/utils/applicationHistory.ts";

const receipts = [
  { jobId: "j1", reference: "APP-A", submittedAt: "2026-12-05T03:00:00Z", cvId: "software-v2", status: "Applied" },
  { jobId: "j2", reference: "APP-B", submittedAt: "2026-12-06T03:00:00Z", cvId: "full-stack-v1", status: "Under review" },
  { jobId: "j3", reference: "APP-C", submittedAt: "2026-12-07T03:00:00Z", cvId: "software-v2", status: "Interview" },
];
const jobs = new Map([
  ["j1", { title: "Senior Developer", company: "Tidequill" }],
  ["j2", { title: "Designer", company: "Kiteberry" }],
]);
const rows = buildApplicationRows(receipts, id => jobs.get(id));
const refs = result => result.map(row => row.receipt.reference);

test("joins available job data and retains receipts with unavailable listings", () => {
  assert.equal(rows.length, 3);
  assert.equal(rows[0].job.title, "Senior Developer");
  assert.equal(rows[2].job, undefined);
});
test("counts real receipt statuses, including empty lists", () => {
  assert.deepEqual(countApplications(rows), { All: 3, Applied: 1, "Under review": 1, Interview: 1 });
  assert.deepEqual(countApplications([]), { All: 0, Applied: 0, "Under review": 0, Interview: 0 });
});
test("filters each application status separately", () => {
  assert.deepEqual(refs(selectApplications(rows, "Applied", "", "newest")), ["APP-A"]);
  assert.deepEqual(refs(selectApplications(rows, "Under review", "", "newest")), ["APP-B"]);
  assert.deepEqual(refs(selectApplications(rows, "Interview", "", "newest")), ["APP-C"]);
});
test("searches job title, company and reference without case sensitivity", () => {
  assert.deepEqual(refs(selectApplications(rows, "All", "  dEVeloper  ", "newest")), ["APP-A"]);
  assert.deepEqual(refs(selectApplications(rows, "All", "KITE", "newest")), ["APP-B"]);
  assert.deepEqual(refs(selectApplications(rows, "All", "app-c", "newest")), ["APP-C"]);
});
test("combines search and status filters", () => {
  assert.deepEqual(selectApplications(rows, "Interview", "Tidequill", "newest"), []);
});
test("sorts newest, oldest and job title without mutating source", () => {
  assert.deepEqual(refs(selectApplications(rows, "All", "", "newest")), ["APP-C", "APP-B", "APP-A"]);
  assert.deepEqual(refs(selectApplications(rows, "All", "", "oldest")), ["APP-A", "APP-B", "APP-C"]);
  assert.deepEqual(refs(selectApplications(rows, "All", "", "job")), ["APP-B", "APP-C", "APP-A"]);
  assert.deepEqual(refs(rows), ["APP-A", "APP-B", "APP-C"]);
});
test("uses stable reference tie-breaks when dates match", () => {
  const tied = buildApplicationRows([
    { ...receipts[1], submittedAt: receipts[0].submittedAt },
    receipts[0],
  ], id => jobs.get(id));
  assert.deepEqual(refs(selectApplications(tied, "All", "", "newest")), ["APP-A", "APP-B"]);
});
test("uses candidate-friendly status labels without adding unsupported stages", () => {
  assert.equal(statusLabel("Applied"), "Applied");
  assert.equal(statusLabel("Under review"), "Under review");
  assert.equal(statusLabel("Interview"), "Interview stage");
});
