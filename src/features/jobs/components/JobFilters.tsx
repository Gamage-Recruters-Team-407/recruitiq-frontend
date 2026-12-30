import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, ListFilter } from "lucide-react";
import { Button, Card } from "@/components/ui";
import type { Job } from "../types/job";
import {
  choices,
  facets,
  refineJobs,
  type Facet,
  type Selection,
} from "../utils/filterJobs";

type Props = {
  jobs: Job[];
  results: Job[];
  filters: Selection;
  today: string;
  onChange: (filters: Selection) => void;
};

export function JobFilters(props: Props) {
  return (
    <Card className="flex flex-wrap items-center gap-2 rounded-lg p-3 shadow-none">
      <ListFilter
        aria-hidden
        size={18}
        className="hidden shrink-0 text-secondary-foreground lg:block"
      />

      {(Object.keys(facets) as Facet[]).map((field) => (
        <Filter key={field} {...props} field={field} />
      ))}
    </Card>
  );
}

function Filter({
  jobs,
  results,
  filters,
  today,
  field,
  onChange,
}: Props & { field: Facet }) {
  const selected = filters[field] ?? [];

  const [draft, setDraft] = useState<string[] | null>(null);

  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  const id = useId();
  const open = draft !== null;

  useEffect(() => {
    if (!open) return;

    function dismiss(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) {
        setDraft(null);
      }
    }

    document.addEventListener("pointerdown", dismiss);

    return () => {
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [open]);

  function close() {
    setDraft(null);
    trigger.current?.focus();
  }

  return (
    <div
      ref={root}
      className="relative min-w-0 grow basis-36"
      onBlur={(event) => {
  if (
    event.relatedTarget &&
    !event.currentTarget.contains(event.relatedTarget)
  ) {
    setDraft(null);
  }
}}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          close();
        }
      }}
    >
      {/* Filter button */}

      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        className="rq-focus flex min-h-9 w-full cursor-pointer items-center justify-between gap-1 rounded-md border border-primary/25 bg-primary/5 px-2 text-xs text-secondary-foreground hover:border-primary aria-expanded:border-primary"
        onClick={() => {
          setDraft(open ? null : selected);
        }}
      >
        <span className="min-w-0 text-left wrap-anywhere">
          {facets[field]}
        </span>

        <strong className="min-w-0 wrap-anywhere text-foreground">
          {selected.join(", ") || "Any"}
        </strong>

        <ChevronDown
          aria-hidden
          size={14}
          className={`shrink-0 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown panel */}

      {draft && (
        <div
          id={id}
          className="absolute left-0 top-full z-20 mt-1.5 max-h-[65vh] w-full overflow-y-auto rounded-lg border border-border bg-surface p-2 shadow-dropdown"
        >
          <fieldset className="min-w-0">
            <legend className="sr-only">
              {facets[field]}
            </legend>

            {field === "salary" && (
              <p className="px-1 py-2 text-xs">
                LKR per month
              </p>
            )}

            {choices(jobs, field).map((value) => {
              const checked = draft.includes(value);

              const count = refineJobs(
                results,
                { ...filters, [field]: [value] },
                today
              ).length;

              return (
  <label
    key={value}
    className="flex min-h-9 min-w-0 cursor-pointer items-center gap-2 rounded-md px-1 py-2 text-xs text-secondary-foreground transition-colors hover:bg-primary/5 focus-within:ring-2 focus-within:ring-primary has-checked:bg-primary/10"
  >
    <input
      type="checkbox"
      checked={checked}
      className="size-4 shrink-0 cursor-pointer accent-primary"
      onChange={() =>
        setDraft(
          checked
            ? draft.filter((item) => item !== value)
            : [...draft, value]
        )
      }
    />

    <span className="min-w-0 flex-1 wrap-anywhere">
      {value}
    </span>

    <span
      aria-hidden="true"
      className="shrink-0 tabular-nums"
    >
      {count}
    </span>
  </label>
);
            })}
          </fieldset>

          {/* Clear and Apply buttons */}

          <div className="mt-1 grid grid-cols-2 gap-1 border-t border-border pt-2">
            <Button
              size="sm"
              variant="ghost"
              className="min-w-0 px-1 text-xs"
              onClick={() => setDraft([])}
            >
              Clear
            </Button>

            <Button
              size="sm"
              className="min-w-0 px-1 text-xs"
              onClick={() => {
                onChange({
                  ...filters,
                  [field]: draft,
                });

                close();
              }}
            >
              Apply
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}