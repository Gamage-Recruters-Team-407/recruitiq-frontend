import Link from "next/link";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { demo, demoScore } from "../services/demoCandidate";
import { sortJobs } from "../utils/filterJobs";
import type { Job } from "../types/job";

export function Recommendations({ jobs }: { jobs: Job[] }) {
  const [expanded, setExpanded] = useState(false);
  const picks = sortJobs(jobs.filter((job) => demo[job.id]?.explanation), "match", demoScore);
  if (!picks.length) return null;

  return (
    <Card className="rounded-lg p-4 shadow-none">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <span className="rounded-md bg-ai/10 p-2 text-ai-text"><Sparkles aria-hidden size={18} /></span>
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
              <Link href={`/jobs/${job.id}`} className="rq-focus block h-full rounded-lg border border-border p-3 text-xs text-secondary-foreground hover:border-primary">
                <div className="flex items-start justify-between gap-1 text-foreground">
                  <h3 className="text-sm font-bold">{job.title}</h3>
                  <Badge className="rounded-sm bg-accent/20 px-2 text-navy">{profile.match}%</Badge>
                </div>
                {job.company} · {job.location === job.arrangement ? job.location : `${job.location} · ${job.arrangement}`}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge className={strong ? "bg-accent/20 text-navy" : "bg-ai/10 text-ai-text"}>
                    {strong ? "Strong fit" : "Stretch role"}
                  </Badge>
                  {profile.explanation}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
