import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { demo } from "../../src/features/jobs/services/demoCandidate.ts";
import { getPublishedJobs } from "../../src/features/jobs/services/mockJobs.ts";
import { verificationLabel, demoRequirements, skillMatches } from "../../src/features/jobs/utils/jobDetails.ts";

test("only explicit synthetic verification has a badge and it identifies the demo", () => {
  assert.equal(verificationLabel({}), undefined);
  assert.equal(verificationLabel({ demoVerification: "unknown" }), undefined);
  assert.equal(verificationLabel(getPublishedJobs()[0]), "Demo \u00b7 Verified company");
});

test("unavailable integrations stay disabled without job-based profile or report links", () => {
  const source = readFileSync(new URL("../../src/features/jobs/components/JobDetails.tsx", import.meta.url), "utf8");
  assert.match(source, /<button[^>]*disabled[^>]*>\s*View skill gap analysis/);
  assert.match(source, /<Button[^>]*disabled[^>]*>\s*View company profile/);
  assert.doesNotMatch(source, /\/(companies|candidate\/skill-gap)\//);
});

test("aggregate coverage alone or inconsistent names leave comparison unknown", () => {
  for (const matchedRequirements of [undefined, ["SQL"], ["SQL", "SQL"], ["SQL", "Java"]]) {
    assert.equal(demoRequirements(["SQL", "Python"], { covered: 2, matchedRequirements }), undefined);
  }
  assert.equal(demoRequirements(["SQL"]), undefined);
});

test("named demo matches agree with published totals and preserve the SQL example", () => {
  for (const job of getPublishedJobs()) {
    const profile = demo[job.id];
    const matches = demoRequirements(job.mustHave, profile);
    if (profile?.matchedRequirements) {
      assert.equal(job.mustHave.filter(name => matches.includes(name)).length, profile.covered);
    }
    if (job.id === "job-3") assert.deepEqual(matches, ["SQL"]);
  }
});

test("skill text comparison respects phrase boundaries", () => {
  assert.equal(skillMatches("React", ["  react developer "]), true);
  assert.equal(skillMatches("Java", ["JavaScript"]), false);
});
