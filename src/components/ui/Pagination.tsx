"use client";
import { cn } from "@/utils/cn";
import { Button } from "./Button";
export function Pagination({
  page,
  totalPages,
  onPageChange,
  className,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  if (totalPages < 1) return null;
  const current = Math.max(1, Math.min(page, totalPages));
  const pages = Array.from(
    new Set(
      [1, current - 1, current, current + 1, totalPages].filter(
        (n) => n >= 1 && n <= totalPages,
      ),
    ),
  ).sort((a, b) => a - b);
  return (
    <nav
      aria-label="Pagination"
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      <Button
        variant="outline"
        disabled={current === 1}
        onClick={() => onPageChange(current - 1)}
      >
        Previous
      </Button>
      {pages.map((p, i) => (
        <span className="inline-flex items-center gap-2" key={p}>
          {p - pages[i - 1] > 1 && <span aria-hidden>…</span>}
          <Button
            size="sm"
            aria-label={"Page " + p}
            aria-current={p === current ? "page" : undefined}
            variant={p === current ? "primary" : "ghost"}
            onClick={() => onPageChange(p)}
          >
            {p}
          </Button>
        </span>
      ))}
      <Button
        variant="outline"
        disabled={current === totalPages}
        onClick={() => onPageChange(current + 1)}
      >
        Next
      </Button>
    </nav>
  );
}
