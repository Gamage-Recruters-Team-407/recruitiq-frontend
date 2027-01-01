import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import {
  parseRankingSearchParams,
  serializeRankingFilters,
} from "../utils/url-state";
import {
  getJobRankings,
  resetMockEvaluationStore,
  triggerJobRescore,
} from "../services";
import { EvaluationApiError } from "../types";

describe("DEV-16 Frontend Phase 2: Leaderboard URL state & blind/rescore rules", () => {
  beforeEach(() => {
    resetMockEvaluationStore();
  });

  it("round-trips every leaderboard filter cleanly through URL search params", () => {
    const input = {
      page: 3,
      pageSize: 50,
      sort: "score" as const,
      sortDir: "desc" as const,
      tier: "STRONG_FIT" as const,
      minScore: 80,
      maxCriticalGaps: 1,
      confidence: "HIGH" as const,
      stage: "Screening",
      lowConfidenceOnly: true,
      search: "C-1042",
    };

    const qs = serializeRankingFilters(input);
    const parsed = parseRankingSearchParams(new URLSearchParams(qs));
    assert.deepEqual(parsed, input);
  });

  it("omits default values when serializing and recovers safely from malformed URL params", () => {
    const defaultsQs = serializeRankingFilters({
      page: 1,
      pageSize: 25,
      sort: "rank",
      sortDir: "asc",
    });
    assert.equal(defaultsQs, "");

    const malformed = parseRankingSearchParams(
      new URLSearchParams(
        "page=-5&pageSize=999&sort=invalid&tier=FAKE&minScore=abc&maxCriticalGaps=-2&confidence=NOPE",
      ),
    );
    assert.equal(malformed.page, 1);
    assert.equal(malformed.pageSize, 25);
    assert.equal(malformed.sort, "rank");
    assert.equal(malformed.sortDir, "asc");
    assert.equal(malformed.tier, undefined);
    assert.equal(malformed.minScore, undefined);
    assert.equal(malformed.maxCriticalGaps, undefined);
    assert.equal(malformed.confidence, undefined);
  });

  it("returns anonymous candidate labels only for blind-mode leaderboard fixture (AC-015)", async () => {
    const blindScale = await getJobRankings("job-scale-2000", {
      page: 1,
      pageSize: 50,
    });
    assert.equal(blindScale.blind_mode_active, true);
    assert.equal(blindScale.items.length, 50);
    for (const row of blindScale.items) {
      assert.match(row.candidate_label, /^Candidate #S-\d{4}$/);
      assert.equal(row.full_name, undefined);
    }
  });

  it("restricts re-score to Recruiters and clears outdated benchmark count", async () => {
    await assert.rejects(
      () =>
        triggerJobRescore("job-bi-analyst", {
          userId: "usr-hm-01",
          name: "Kasun Silva",
          role: "HIRING_MANAGER",
          tenantId: "tenant-acme-001",
        }),
      (err: unknown) =>
        err instanceof EvaluationApiError && err.status === 403,
    );

    const res = await triggerJobRescore("job-bi-analyst", {
      userId: "usr-rec-01",
      name: "Dewshan Perera",
      role: "RECRUITER",
      tenantId: "tenant-acme-001",
    });
    assert.equal(res.job_id, "job-bi-analyst");
    assert.equal(res.requirement_version, 3);

    const updated = await getJobRankings("job-bi-analyst");
    assert.equal(updated.outdated_benchmark_count, 0);
  });
});
