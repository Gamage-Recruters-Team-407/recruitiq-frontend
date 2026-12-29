import { EyeOff } from "lucide-react";

export function MaskedField({
  label,
  value,
  masked,
}: {
  label: string;
  value?: string | number | null;
  masked: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-1.5 text-xs text-muted">
      <span className="font-medium text-foreground">{label}:</span>
      {masked || value === undefined || value === null ? (
        <span className="inline-flex items-center gap-1 rounded bg-surface-secondary px-2 py-0.5 italic text-muted">
          <EyeOff aria-hidden className="h-3 w-3" />
          Hidden by policy
        </span>
      ) : (
        <span>{value}</span>
      )}
    </div>
  );
}
