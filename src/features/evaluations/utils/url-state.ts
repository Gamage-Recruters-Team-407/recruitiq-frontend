import {
  ConfidenceBandSchema,
  MatchTierSchema,
  RankingFiltersSchema,
  RankingSortFieldSchema,
  type ResolvedRankingFilters,
} from "../types";

export type RawSearchParams =
  | URLSearchParams
  | Record<string, string | string[] | undefined>;

function readParam(params: RawSearchParams, key: string): string | undefined {
  if (params instanceof URLSearchParams) {
    const v = params.get(key);
    return v === null ? undefined : v;
  }
  const raw = params[key];
  if (Array.isArray(raw)) return raw[0];
  return raw;
}

function parseOptionalNumber(raw: string | undefined): number | undefined {
  if (raw === undefined || raw.trim() === "") return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
}

/**
 * Parses URL search parameters into validated ResolvedRankingFilters.
 * Invalid values fall back safely to defaults so malformed URLs never crash the page.
 */
export function parseRankingSearchParams(
  params: RawSearchParams,
): ResolvedRankingFilters {
  const pageRaw = parseOptionalNumber(readParam(params, "page"));
  const pageSizeRaw = parseOptionalNumber(readParam(params, "pageSize"));
  const sortRaw = readParam(params, "sort");
  const sortDirRaw = readParam(params, "sortDir");
  const tierRaw = readParam(params, "tier");
  const minScoreRaw = parseOptionalNumber(readParam(params, "minScore"));
  const maxCriticalGapsRaw = parseOptionalNumber(
    readParam(params, "maxCriticalGaps"),
  );
  const confidenceRaw = readParam(params, "confidence");
  const stageRaw = readParam(params, "stage")?.trim();
  const lowConfRaw = readParam(params, "lowConfidenceOnly");
  const searchRaw = readParam(params, "search")?.trim();

  const candidate = {
    page:
      pageRaw !== undefined && Number.isInteger(pageRaw) && pageRaw >= 1
        ? pageRaw
        : 1,
    pageSize:
      pageSizeRaw !== undefined &&
      Number.isInteger(pageSizeRaw) &&
      pageSizeRaw >= 1 &&
      pageSizeRaw <= 100
        ? pageSizeRaw
        : 25,
    sort: RankingSortFieldSchema.safeParse(sortRaw).success
      ? sortRaw
      : "rank",
    sortDir: sortDirRaw === "desc" ? "desc" : "asc",
    tier: MatchTierSchema.safeParse(tierRaw).success ? tierRaw : undefined,
    minScore:
      minScoreRaw !== undefined && minScoreRaw >= 0 && minScoreRaw <= 100
        ? minScoreRaw
        : undefined,
    maxCriticalGaps:
      maxCriticalGapsRaw !== undefined &&
      Number.isInteger(maxCriticalGapsRaw) &&
      maxCriticalGapsRaw >= 0
        ? maxCriticalGapsRaw
        : undefined,
    confidence: ConfidenceBandSchema.safeParse(confidenceRaw).success
      ? confidenceRaw
      : undefined,
    stage: stageRaw ? stageRaw : undefined,
    lowConfidenceOnly: lowConfRaw === "true" ? true : undefined,
    search: searchRaw ? searchRaw : undefined,
  };

  return RankingFiltersSchema.parse(candidate);
}

/**
 * Serializes leaderboard filters into a clean URL query string (omitting defaults).
 */
export function serializeRankingFilters(
  filters: Partial<ResolvedRankingFilters>,
): string {
  const params = new URLSearchParams();

  if (filters.page && filters.page > 1) {
    params.set("page", String(filters.page));
  }
  if (filters.pageSize && filters.pageSize !== 25) {
    params.set("pageSize", String(filters.pageSize));
  }
  if (filters.sort && filters.sort !== "rank") {
    params.set("sort", filters.sort);
  }
  if (filters.sortDir && filters.sortDir !== "asc") {
    params.set("sortDir", filters.sortDir);
  }
  if (filters.tier) {
    params.set("tier", filters.tier);
  }
  if (filters.minScore !== undefined) {
    params.set("minScore", String(filters.minScore));
  }
  if (filters.maxCriticalGaps !== undefined) {
    params.set("maxCriticalGaps", String(filters.maxCriticalGaps));
  }
  if (filters.confidence) {
    params.set("confidence", filters.confidence);
  }
  if (filters.stage) {
    params.set("stage", filters.stage);
  }
  if (filters.lowConfidenceOnly) {
    params.set("lowConfidenceOnly", "true");
  }
  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  return params.toString();
}
