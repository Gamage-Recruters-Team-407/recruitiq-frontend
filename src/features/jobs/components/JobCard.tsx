import Image from "next/image";
import Link from "next/link";
import { Banknote, Bookmark, BriefcaseBusiness, MapPin, Sparkles } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import type { Job } from "../types/job";
import { demo } from "../services/demoCandidate";
import { closingSoon } from "../utils/filterJobs";

const dates = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });
const money = new Intl.NumberFormat("en-GB");
const colors: Record<string, string> = {
  LL: "bg-primary text-inverse",
  TS: "bg-accent text-navy",
  KS: "bg-ai-text text-inverse",
  PR: "bg-teal-hover text-inverse",
};

type Props = { job: Job; today: string; saved: boolean; toggle: () => void };

export function JobCard({ job, today, saved, toggle }: Props) {
  const profile = demo[job.id];
  return (
    <Card className="rounded-lg p-4 shadow-none hover:border-primary/50">
      <article className="flex flex-wrap gap-3 sm:flex-nowrap">
        <div aria-hidden className={`grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg font-bold ${colors[job.companyInitials] ?? "bg-navy text-inverse"}`}>
          {job.companyLogo ? <Image src={job.companyLogo} width={44} height={44} alt="" /> : job.companyInitials}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold">
              <Link href={`/jobs/${job.id}`} className="rq-focus rounded-sm hover:text-primary hover:underline">
                {job.title}
              </Link>
            </h3>
            {profile?.application && (
              <Badge variant="information">Demo · Applied · {profile.application}</Badge>
            )}
            {!profile?.application && closingSoon(job, today) && <Badge variant="warning">Closing soon</Badge>}
          </div>
          <p className="type-body-sm text-secondary-foreground">{job.company}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-secondary-foreground [&_span]:flex [&_span]:items-center [&_span]:gap-1">
            <span><MapPin aria-hidden size={15} />{job.location}</span>
            <span><BriefcaseBusiness aria-hidden size={15} />{job.arrangement} · {job.employmentType} · {job.seniority}</span>
            <span>
              <Banknote aria-hidden size={15} />
              {job.salaryMin != null && job.salaryMax != null
                ? `${job.currency} ${money.format(job.salaryMin)}–${money.format(job.salaryMax)} / ${job.payPeriod}`
                : "Salary not disclosed"}
            </span>
          </div>
          <ul aria-label="Skills" className="flex flex-wrap gap-1 pt-1">
            {job.skills.map((skill) => (
              <li key={skill}><Badge className="rounded-sm px-2 font-normal text-foreground">{skill}</Badge></li>
            ))}
          </ul>
        </div>
        <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs text-secondary-foreground sm:w-auto sm:flex-col sm:items-end sm:justify-start">
          <div className="flex items-center gap-2">
            {profile && (
              <Badge className="items-center gap-1 rounded-sm bg-ai/10 text-ai-text">
                <Sparkles aria-hidden size={14} />{profile.match}% match · Demo
              </Badge>
            )}
            <Button variant="outline" size="sm" className="border-border px-2 text-primary"
              disabled={!saved && job.closesAt < today}
              aria-pressed={saved} aria-label={`Save ${job.title}`} onClick={toggle}>
              <Bookmark aria-hidden fill={saved ? "currentColor" : "none"} />
            </Button>
          </div>
          <time dateTime={job.publishedAt}>Posted {dates.format(Date.parse(job.publishedAt))}</time>
          <time dateTime={job.closesAt}>Closes {dates.format(Date.parse(job.closesAt))}</time>
        </div>
      </article>
    </Card>
  );
}
