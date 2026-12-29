import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, ListFilter } from "lucide-react";
import { Button, Card, Checkbox } from "@/components/ui";
import type { Job } from "../types/job";
import { choices, facets, refineJobs, type Facet, type Selection } from "../utils/filterJobs";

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
      <ListFilter aria-hidden size={18} className="hidden text-secondary-foreground lg:block" />
      {(Object.keys(facets) as Facet[]).map((field) => (
        <Filter key={field} {...props} field={field} />
      ))}
    </Card>
  );
}

function Filter({ jobs, results, filters, today, field, onChange }: Props & { field: Facet }) {
  const selected = filters[field] ?? [];
  const [draft, setDraft] = useState<string[] | null>(null);
  const [offset, setOffset] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const open = draft !== null;

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setDraft(null);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  function close() {
    setDraft(null);
    trigger.current?.focus();
  }

  return (
    <div ref={root} className="relative min-w-0 grow"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDraft(null);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") close();
      }}
    >
      <button ref={trigger} type="button" aria-expanded={open} aria-controls={open ? id : undefined}
        className="rq-focus flex min-h-9 w-full cursor-pointer items-center justify-between gap-1 rounded-md border border-primary/25 bg-primary/5 px-2 text-xs text-secondary-foreground hover:border-primary aria-expanded:border-primary"
        onClick={(event) => {
          const left = event.currentTarget.getBoundingClientRect().left;
          setOffset(Math.min(0, window.innerWidth - left - 224));
          setDraft(open ? null : selected);
        }}
      >
        {facets[field]}
        <strong className="text-foreground">{selected.join(", ") || "Any"}</strong>
        <ChevronDown aria-hidden size={14} className={open ? "rotate-180" : ""} />
      </button>
      {draft && (
        <div id={id} style={{ left: offset }}
          className="absolute z-20 mt-2 max-h-[65vh] w-[208px] max-w-[90vw] overflow-y-auto rounded-lg border border-border bg-surface p-2 shadow-dropdown">
          <fieldset>
            <legend className="sr-only">{facets[field]}</legend>
            {field === "salary" && <p className="p-2 text-xs">LKR per month</p>}
            {choices(jobs, field).map((value) => {
              const checked = draft.includes(value);
              const count = refineJobs(results, { ...filters, [field]: [value] }, today).length;
              return (
                <div key={value} className="flex items-center justify-between rounded-sm p-2 text-xs text-secondary-foreground has-checked:bg-primary/5">
                  <Checkbox label={value} checked={checked} className="size-4"
                    onChange={() => setDraft(checked ? draft.filter((item) => item !== value) : [...draft, value])}
                  />
                  {count}
                </div>
              );
            })}
          </fieldset>
          <div className="mt-1 flex justify-between border-t border-border pt-2">
            <Button size="sm" variant="ghost" onClick={() => setDraft([])}>Clear</Button>
            <Button size="sm" onClick={() => {
              onChange({ ...filters, [field]: draft });
              close();
            }}>Apply</Button>
          </div>
        </div>
      )}
    </div>
  );
}
