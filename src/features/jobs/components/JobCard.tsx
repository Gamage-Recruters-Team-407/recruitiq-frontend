import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, MapPin } from "lucide-react";
import { Badge, Card, CardTitle } from "@/components/ui";
import type { Job } from "../types/job";

export function JobCard({ job }: { job: Job }) {
  return (
    <Card className="h-full p-5 hover:border-primary">
      <article className="flex h-full flex-col gap-4">
        <header className="space-y-2">
          <Badge variant="primary">{job.category}</Badge>
          <CardTitle>
            <Link
              href={`/jobs/${job.id}`}
              className="rq-focus flex items-start justify-between gap-2 rounded-sm hover:text-primary hover:underline"
            >
              {job.title}
              <ArrowUpRight aria-hidden className="mt-1 size-icon-md shrink-0 text-primary" />
            </Link>
          </CardTitle>
          <p className="type-label">{job.company}</p>
        </header>
        <div className="type-body-sm flex flex-wrap gap-x-4 gap-y-2 text-secondary-foreground">
          <span className="flex items-center gap-1">
            <MapPin aria-hidden className="size-icon-sm" />
            {job.location}
          </span>
          <span className="flex items-center gap-1">
            <BriefcaseBusiness aria-hidden className="size-icon-sm" />
            {job.employmentType}
          </span>
        </div>
        <p className="type-body-sm text-secondary-foreground">{job.description}</p>
        <ul aria-label="Skills" className="mt-auto flex flex-wrap gap-2 border-t border-border pt-4">
          {job.skills.map((skill) => (
            <li key={skill}><Badge>{skill}</Badge></li>
          ))}
        </ul>
      </article>
    </Card>
  );
}
