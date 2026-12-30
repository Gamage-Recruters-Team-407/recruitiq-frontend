import { Info } from "lucide-react";

export function AdvisoryDisclaimer() {
  return (
    <div
      role="note"
      aria-label="AI decision support notice"
      className="flex items-center gap-2.5 rounded-lg border border-violet-200 bg-violet-50/70 px-4 py-2.5 text-sm text-slate-700"
    >
      <Info aria-hidden className="h-4 w-4 shrink-0 text-violet-700" />
      <p>
        <strong className="font-semibold text-violet-900">AI Advisory:</strong>{" "}
        AI ranking supports, never replaces, human decisions. Final hiring and
        rejection actions remain exclusively under human control.
      </p>
    </div>
  );
}
