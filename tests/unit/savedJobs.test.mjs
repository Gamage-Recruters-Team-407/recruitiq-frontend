import { test } from "node:test";
import assert from "node:assert/strict";
import { localDay, readBookmarks, savedRows, selectSaved, tabs } from "../../src/features/jobs/utils/savedJobs.ts";

const today = "2026-12-30";
const stamp = "2026-12-29T10:00:00.000Z";
const jobs = [
  { id: "a", status: "published", closesAt: "2027-01-06" },
  { id: "b", status: "published", closesAt: today },
  { id: "c", status: "closed", closesAt: "2026-12-28" },
  { id: "d", status: "published", closesAt: "2026-12-29" },
  { id: "e", status: "draft", closesAt: today },
];
const demo = { a: { match: 70 }, b: { application: "Interview", match: 93 } };
const bookmarks = jobs.map(({ id }, index) => ({ id, savedAt: `2026-12-2${index}T09:00:00.000Z` }));
const rows = savedRows(bookmarks, jobs, demo, today);
const ids = (tab, sort = "closing") => selectSaved(rows, tab, sort).map(({ job }) => job.id);

test("filters open, applied and closed bookmarks separately", () => {
  assert.deepEqual(ids("All"), ["b", "a", "c", "d"]);
  assert.deepEqual(ids("Not applied"), ["a"]);
  assert.deepEqual(ids("Applied"), ["b"]);
  assert.deepEqual(ids("Closed"), ["c", "d"]);
});

test("sorts by save instant and demo score without mutating the source", () => {
  const before = structuredClone(rows);
  assert.deepEqual(ids("All", "recent"), ["d", "c", "b", "a"]);
  assert.deepEqual(ids("All", "match"), ["b", "a", "c", "d"]);
  assert.deepEqual(rows, before);
});

test("empty state for every filter", () => {
  for (const tab of tabs) assert.deepEqual(selectSaved([], tab, "recent"), []);
});

test("only open unapplied jobs within seven days trigger warnings", () => {
  assert.deepEqual(rows.filter((row) => row.soon).map((row) => row.job.id), ["a"]);
  assert.equal(savedRows(bookmarks, jobs, demo, "2026-12-29")[0].soon, false);
  assert.equal(savedRows(bookmarks, jobs, {}, today)[1].soon, true);
});

test("closed and expired jobs are retained through day 30 only", () => {
  for (const status of ["closed", "published"]) {
    const fixture = [{ id: "a", status, closesAt: "2026-11-30" }];
    assert.equal(savedRows(bookmarks, fixture, {}, today)[0].closed, true);
    assert.deepEqual(savedRows(bookmarks, fixture, {}, "2026-12-31"), []);
  }
});

test("draft, unknown, private and invalid date entries cannot appear", () => {
  const unsafe = [jobs[4], { ...jobs[1], status: "private" }, { ...jobs[0], closesAt: "" }];
  assert.deepEqual(savedRows(bookmarks, unsafe, {}, today), []);
});

test("saved dates use the Sri Lankan day at midnight", () => {
  assert.equal(localDay(new Date("2026-12-29T18:29:59Z")), "2026-12-29");
  assert.equal(localDay(new Date("2026-12-29T18:30:00Z")), today);
});

test("restores serialized dates and preserves an intentionally empty store", () => {
  assert.deepEqual(readBookmarks(JSON.stringify(bookmarks), [], stamp), bookmarks);
  assert.deepEqual(readBookmarks("[]", bookmarks, stamp), []);
});

test("deduplicates legacy IDs and normalizes timestamps", () => {
  const raw = JSON.stringify(["a", "a", { jobId: "b", savedAt: "2026-12-29T15:30:00+05:30" }, null]);
  assert.deepEqual(readBookmarks(raw, [], stamp), [{ id: "a", savedAt: stamp }, { id: "b", savedAt: stamp }]);
});

test("retains the newest duplicate and handles absent or malformed storage", () => {
  const raw = JSON.stringify([{ id: "a", savedAt: stamp }, bookmarks[0]]);
  assert.deepEqual(readBookmarks(raw, [], stamp), [{ id: "a", savedAt: stamp }]);
  for (const invalid of [null, "{", "{}"]) assert.deepEqual(readBookmarks(invalid, bookmarks, stamp), bookmarks);
});
