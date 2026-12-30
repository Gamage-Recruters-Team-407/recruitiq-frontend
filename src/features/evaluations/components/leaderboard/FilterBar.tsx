"use client";

import { ArrowDownUp, RotateCcw } from "lucide-react";
import { Button, Checkbox, Input, SearchInput, Select } from "@/components/ui";
import type {
  ConfidenceBand,
  MatchTier,
  RankingSortField,
  ResolvedRankingFilters,
} from "../../types";

const TIER_OPTIONS = [
  { value: "", label: "All tiers" },
  { value: "STRONG_FIT", label: "Strong Fit (≥80)" },
  { value: "GOOD_FIT", label: "Good Fit (65–79)" },
  { value: "PARTIAL_FIT", label: "Partial Fit (45–64)" },
  { value: "LOW_FIT", label: "Low Fit (<45)" },
] as const;

const CONFIDENCE_OPTIONS = [
  { value: "", label: "All confidence" },
  { value: "HIGH", label: "High (≥85%)" },
  { value: "MEDIUM", label: "Medium (70–84%)" },
  { value: "LOW", label: "Low (<70%)" },
] as const;

const GAPS_OPTIONS = [
  { value: "", label: "Any critical gaps" },
  { value: "0", label: "0 critical gaps" },
  { value: "1", label: "≤ 1 critical gap" },
  { value: "2", label: "≤ 2 critical gaps" },
  { value: "3", label: "≤ 3 critical gaps" },
] as const;

const STAGE_OPTIONS = [
  { value: "", label: "All stages" },
  { value: "Applied", label: "Applied" },
  { value: "Screening", label: "Screening" },
  { value: "Shortlisted", label: "Shortlisted" },
  { value: "Interview", label: "Interview" },
  { value: "Hired", label: "Hired" },
] as const;

const SORT_OPTIONS = [
  { value: "rank", label: "Rank position" },
  { value: "score", label: "Compatibility score" },
  { value: "confidence", label: "AI confidence" },
  { value: "readiness", label: "Skill readiness" },
] as const;

export interface FilterBarProps {
  filters: ResolvedRankingFilters;
  onChange: (patch: Partial<ResolvedRankingFilters>) => void;
  onReset: () => void;
}

export function FilterBar({ filters, onChange, onReset }: FilterBarProps) {
  const hasActiveFilters = Boolean(
    filters.tier ||
      filters.minScore !== undefined ||
      filters.maxCriticalGaps !== undefined ||
      filters.confidence ||
      filters.stage ||
      filters.lowConfidenceOnly ||
      filters.search ||
      filters.sort !== "rank" ||
      filters.sortDir !== "asc",
  );

  return (
    <section
      aria-label="Leaderboard filters"
      className="grid gap-4 rounded-card border border-border bg-surface p-4 shadow-card"
    >
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <SearchInput
          label="Search candidate"
          placeholder="Candidate label or name..."
          value={filters.search ?? ""}
          onChange={(e) =>
            onChange({
              search: e.target.value || undefined,
              page: 1,
            })
          }
        />

        <Select
          label="Match tier"
          value={filters.tier ?? ""}
          options={TIER_OPTIONS}
          onChange={(e) =>
            onChange({
              tier: (e.target.value || undefined) as MatchTier | undefined,
              page: 1,
            })
          }
        />

        <Select
          label="AI confidence band"
          value={filters.confidence ?? ""}
          options={CONFIDENCE_OPTIONS}
          onChange={(e) =>
            onChange({
              confidence: (e.target.value || undefined) as
                | ConfidenceBand
                | undefined,
              page: 1,
            })
          }
        />

        <Select
          label="Pipeline stage"
          value={filters.stage ?? ""}
          options={STAGE_OPTIONS}
          onChange={(e) =>
            onChange({
              stage: e.target.value || undefined,
              page: 1,
            })
          }
        />
      </div>

      <div className="grid items-end gap-3 md:grid-cols-2 lg:grid-cols-4">
        <Input
          label="Min compatibility (%)"
          type="number"
          min={0}
          max={100}
          placeholder="e.g. 70"
          value={filters.minScore ?? ""}
          onChange={(e) => {
            const raw = e.target.value;
            const parsed = raw === "" ? undefined : Number(raw);
            onChange({
              minScore:
                parsed !== undefined && Number.isFinite(parsed)
                  ? Math.max(0, Math.min(100, parsed))
                  : undefined,
              page: 1,
            });
          }}
        />

        <Select
          label="Max critical gaps"
          value={
            filters.maxCriticalGaps !== undefined
              ? String(filters.maxCriticalGaps)
              : ""
          }
          options={GAPS_OPTIONS}
          onChange={(e) =>
            onChange({
              maxCriticalGaps:
                e.target.value === "" ? undefined : Number(e.target.value),
              page: 1,
            })
          }
        />

        <div className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <Select
              label="Sort by"
              value={filters.sort}
              options={SORT_OPTIONS}
              onChange={(e) =>
                onChange({
                  sort: e.target.value as RankingSortField,
                  page: 1,
                })
              }
            />
          </div>
          <Button
            variant="outline"
            size="md"
            aria-label={`Sort direction: ${filters.sortDir === "asc" ? "ascending" : "descending"}`}
            title={`Toggle sort direction (${filters.sortDir.toUpperCase()})`}
            onClick={() =>
              onChange({
                sortDir: filters.sortDir === "asc" ? "desc" : "asc",
                page: 1,
              })
            }
          >
            <ArrowDownUp aria-hidden className="h-4 w-4" />
            <span className="uppercase">{filters.sortDir}</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pb-1">
          <Checkbox
            label="Low confidence only"
            checked={Boolean(filters.lowConfidenceOnly)}
            onChange={(e) =>
              onChange({
                lowConfidenceOnly: e.target.checked ? true : undefined,
                page: 1,
              })
            }
          />
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw />}
              onClick={onReset}
            >
              Reset
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
