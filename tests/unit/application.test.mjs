import assert from "node:assert/strict";
import { test } from "node:test";
import {
  cvs, eligible, parseReceipts, prepareReceipt, questionsFor, validateDraft,
} from "../../src/features/jobs/services/application.ts";
import { getPublishedJobById } from "../../src/features/jobs/services/mockJobs.ts";
import { localDay } from "../../src/features/jobs/utils/savedJobs.ts";

const job = getPublishedJobById("saved-frontend");
const now = new Date("2026-12-31T10:30:00Z");
const today = localDay(now);
const questions = questionsFor(job);
const draft = {
  cvId: cvs[0].id, answers: { experience: "Built a dashboard", arrangement: "No" },
  note: "Private example", consent: true,
};

test("the primary and verified CV versions are distinct selectable examples", () => {
  assert.equal(cvs.filter(cv => cv.primary).length, 1);
  assert.ok(cvs.some(cv => cv.verified));
  for (const cv of cvs) {
    const receipt = prepareReceipt(job, { ...draft, cvId: cv.id }, undefined, today, now);
    assert.equal(receipt.cvId, cv.id);
  }
});

test("dynamic questions include the role skill and accept negative and optional answers", () => {
  assert.ok(questions[0].question.includes(job.mustHave[0]));
  assert.notDeepEqual(questions, questionsFor(getPublishedJobById("job-3")));
  assert.deepEqual(validateDraft({ ...draft, note: "" }, questions), {});
  assert.deepEqual(validateDraft({ ...draft, answers: { ...draft.answers, availability: "Immediately" } }, questions), {});
});

test("missing CV, whitespace, missing yes/no and unchecked consent prevent submission", () => {
  const invalid = { ...draft, cvId: "missing", answers: { experience: "  " }, consent: false };
  assert.deepEqual(Object.keys(validateDraft(invalid, questions)), ["cv", "experience", "arrangement", "consent"]);
  assert.throws(() => prepareReceipt(job, invalid, undefined, today, now));
});

test("invalid choices and overlong text are rejected", () => {
  const answers = { experience: "x".repeat(501), arrangement: "Maybe", availability: "Unknown" };
  const errors = validateDraft({ ...draft, answers, note: "x".repeat(1501) }, questions);
  assert.deepEqual(Object.keys(errors), ["experience", "arrangement", "availability", "note"]);
});

test("unknown, unpublished and expired jobs cannot accept applications", () => {
  for (const target of [undefined, { ...job, status: "draft" }, { ...job, status: "closed" }, getPublishedJobById("saved-junior")]) {
    assert.equal(eligible(target, today), false);
    assert.throws(() => prepareReceipt(target, draft, undefined, today, now));
  }
});

test("the closing day includes the full Sri Lankan calendar day and is rechecked on submit", () => {
  assert.ok(eligible(job, localDay(new Date("2027-01-02T18:29:59Z"))));
  const expired = new Date("2027-01-02T18:30:00Z");
  assert.throws(() => prepareReceipt(job, draft, undefined, localDay(expired), expired));
});

test("repeat attempts preserve the existing reference, status and CV", () => {
  const receipt = prepareReceipt(job, draft, undefined, today, now);
  for (const status of ["Applied", "Under review", "Interview"]) {
    const existing = { ...receipt, status };
    assert.equal(prepareReceipt(job, { ...draft, cvId: cvs[1].id }, existing, today, now), existing);
  }
});

test("receipts round-trip without answers, notes or consent and invalid storage fails closed", () => {
  const receipt = prepareReceipt(job, draft, undefined, today, now);
  assert.equal(receipt.status, "Applied");
  assert.match(receipt.reference, /^APP-2026-/);
  assert.equal(receipt.submittedAt, now.toISOString());
  assert.deepEqual(Object.keys(receipt).sort(), ["cvId", "jobId", "reference", "status", "submittedAt"]);
  assert.deepEqual(parseReceipts(JSON.stringify([receipt])), [receipt]);
  assert.deepEqual(parseReceipts(null), []);
  for (const raw of ["{", "{}", "[null]", JSON.stringify([{ ...receipt, cvId: "unknown" }])]) {
    assert.throws(() => parseReceipts(raw));
  }
});
