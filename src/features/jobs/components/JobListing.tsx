
"use client";

import { useRef, useState } from "react";
import {
  Button,
  Card,
  EmptyState,
  Pagination,
  SearchInput,
  Select,
} from "@/components/ui";
import type { Job } from "../types/job";
import { filterJobs, initialFilters } from "../utils/filterJobs";
import { JobCard } from "./JobCard";

const pageSize = 6;

const fields = [
  { key: "location", label: "Location", all: "All locations" },
  { key: "employmentType", label: "Employment type", all: "All types" },
  { key: "category", label: "Category", all: "All categories" },
] as const;

export function JobListing({ jobs }: { jobs: Job[] }) {
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);

  const heading = useRef<HTMLHeadingElement>(null);

  const matches = filterJobs(jobs, filters);
  const start = (page - 1) * pageSize;
  const totalPages = Math.ceil(matches.length / pageSize);

  function updateFilters(changes: Partial<typeof initialFilters>) {
    setFilters((previousFilters) => ({
      ...previousFilters,
      ...changes,
    }));

    setPage(1);
  }

  return (
    <>
      <Card className="p-4 md:p-6">
        <div
          role="search"
          aria-label="Find jobs"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]"
        >
          <SearchInput
            label="Keywords"
            placeholder="Job title, company or skill"
            value={filters.keyword}
            onChange={(event) =>
              updateFilters({ keyword: event.target.value })
            }
          />

          {fields.map(({ key, label, all }) => {
            const values = [
              ...new Set(jobs.map((job) => job[key])),
            ].sort();

            return (
              <Select
                key={key}
                label={label}
                value={filters[key]}
                options={[
                  { value: "", label: all },
                  ...values.map((value) => ({
                    value,
                    label: value,
                  })),
                ]}
                onChange={(event) =>
                  updateFilters({ [key]: event.target.value })
                }
              />
            );
          })}
        </div>
      </Card>

      <div className="my-4 flex flex-wrap items-center justify-between gap-2">
        <h2
          ref={heading}
          tabIndex={-1}
          className="type-h4 rq-focus scroll-mt-4"
        >
          <span aria-live="polite" aria-atomic="true">
            {matches.length} {matches.length === 1 ? "job" : "jobs"} found

            {totalPages > 1 && (
              <span className="sr-only">
                , page {page} of {totalPages}
              </span>
            )}
          </span>
        </h2>

        <Button
          variant="link"
          onClick={() => updateFilters(initialFilters)}
        >
          Clear filters
        </Button>
      </div>

      {matches.length === 0 ? (
        <EmptyState
          title="No matching jobs"
          description="Try a different keyword or clear the filters."
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {matches.slice(start, start + pageSize).map((job) => (
            <li key={job.id}>
              <JobCard job={job} />
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <Pagination
          className="mt-8 justify-center"
          page={page}
          totalPages={totalPages}
          onPageChange={(nextPage) => {
            setPage(nextPage);
            heading.current?.focus();
          }}
        />
      )}
    </>
  );
}
