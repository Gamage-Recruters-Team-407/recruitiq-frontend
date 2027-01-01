import { Sparkles, UserCheck } from "lucide-react";

export function AiGeneratedTag({ label = "AI-generated" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-800">
      <Sparkles aria-hidden className="h-3 w-3" />
      <span>{label}</span>
    </span>
  );
}

export function HumanTag({ label = "Human" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
      <UserCheck aria-hidden className="h-3 w-3" />
      <span>{label}</span>
    </span>
  );
}
