import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { demo, demoScore } from "../services/demoCandidate";
import { sortJobs } from "../utils/filterJobs";
import type { Job } from "../types/job";
import motion from "./jobMotion.module.css";

export function Recommendations({ jobs }: { jobs: Job[] }) {
  const [expanded, setExpanded] = useState(false);
  const picks = sortJobs(jobs.filter((job) => demo[job.id]?.explanation), "match", demoScore);
  if (!picks.length) return null;

  return (
    <Card className="rounded-xl border-ai/20 bg-surface p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ai/10 text-ai-text"><Sparkles aria-hidden size={18} /></span>
        <div className="mr-auto">
          <h2 className="font-bold">Recommended jobs · Demo</h2>
          <p className="text-xs text-secondary-foreground">Sample matches only. No CV has been analysed.</p>
        </div>
        {picks.length > 3 && (
          <Button variant="ghost" size="sm" className="text-primary" aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}>
            {expanded ? "Show less" : `View all ${picks.length} →`}
          </Button>
        )}
      </div>
      <ul className="grid gap-3 md:grid-cols-3">
        {picks.slice(0, expanded ? picks.length : 3).map((job) => {
          const profile = demo[job.id]!;
          const strong = profile.covered === job.mustHave.length;
          return (
            <li key={job.id}>
              <Link href={`/jobs/${job.id}`} className="rq-focus group block h-full rounded-xl border border-border bg-surface p-4 text-xs text-secondary-foreground no-underline hover:border-primary/40 hover:shadow-md motion-safe:transition-[transform,border-color,box-shadow] motion-safe:duration-normal motion-safe:hover:-translate-y-0.5">
                <div className="flex items-start justify-between gap-1 text-foreground">
                  <h3 className="min-w-0 wrap-anywhere text-sm font-bold group-hover:text-primary">{job.title}</h3>
                  <Badge className="shrink-0 rounded-full bg-accent/20 px-2 text-navy">{profile.match}%</Badge>
                </div>
                {job.company} · {job.location === job.arrangement ? job.location : `${job.location} · ${job.arrangement}`}
                <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-secondary">
                  <div className={`h-full rounded-full bg-accent ${motion.fill}`} style={{ width: `${profile.match}%` }} />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge className={strong ? "bg-accent/20 text-navy" : "bg-ai/10 text-ai-text"}>
                    {strong ? "Strong fit" : "Stretch role"}
                  </Badge>
                  {profile.explanation}
                </div>
                <span aria-hidden="true" className="mt-3 flex items-center justify-end gap-1 font-semibold text-primary">
                  View job <ArrowRight size={14} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
