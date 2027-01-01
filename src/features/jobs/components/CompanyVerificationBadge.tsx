import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui";
import type { Job } from "../types/job";
import { verificationLabel } from "../utils/jobDetails";

export function CompanyVerificationBadge({ job }: { job: Job }) {
  const label = verificationLabel(job);
  if (!label) return null;
  return (
    <Badge variant="success" className="items-center gap-1 px-2 py-0.5 text-[11.5px]">
      <ShieldCheck aria-hidden size={14} className="shrink-0" />
      {label}
    </Badge>
  );
}
