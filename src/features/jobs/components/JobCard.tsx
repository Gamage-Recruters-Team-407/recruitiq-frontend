import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Banknote, Bookmark, BriefcaseBusiness, MapPin, Sparkles } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import type { Job } from "../types/job";
import { demo } from "../services/demoCandidate";
import { closingSoon } from "../utils/filterJobs";
import motion from "./jobMotion.module.css";

const dates = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });
const money = new Intl.NumberFormat("en-GB");
const colors: Record<string, string> = {
  LL: "bg-primary text-inverse",
  TS: "bg-accent text-navy",
  KS: "bg-ai-text text-inverse",
  PR: "bg-teal-hover text-inverse",
};

type Props = { application?: string; job: Job; today: string; saved: boolean; toggle: () => void };

export function JobCard({ application, job, today, saved, toggle }: Props) {
  const profile = demo[job.id];
  return (
    <Card className="group relative isolate rounded-xl p-4 shadow-sm hover:border-primary/40 hover:shadow-md focus-within:border-primary/40 motion-safe:transition-[transform,box-shadow,border-color] motion-safe:duration-normal motion-safe:hover:-translate-y-0.5 sm:p-5">
      <article className="flex flex-wrap gap-4 sm:flex-nowrap">
        <div aria-hidden className={`grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl font-bold shadow-sm ${colors[job.companyInitials] ?? "bg-navy text-inverse"}`}>
          {job.companyLogo ? <Image src={job.companyLogo} width={48} height={48} alt="" className="object-contain" /> : job.companyInitials}
        </div>
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold">
              <Link href={`/jobs/${job.id}`} className="rq-focus rounded-sm wrap-anywhere no-underline hover:no-underline group-hover:text-primary motion-safe:transition-colors motion-safe:duration-fast after:absolute after:inset-0 after:z-10 after:cursor-pointer after:rounded-xl after:content-['']">
                {job.title}
              </Link>
            </h3>
            {application && <Badge variant="information">Demo &middot; Applied{application !== "Applied" && <> &middot; {application}</>}</Badge>}
            {!application && closingSoon(job, today) && <Badge variant="warning">Closing soon</Badge>}
          </div>
          <p className="type-body-sm font-medium text-secondary-foreground">{job.company}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-secondary-foreground [&_span]:flex [&_span]:items-center [&_span]:gap-1.5">
            <span><MapPin aria-hidden size={15} className="shrink-0 text-muted" />{job.location}</span>
            <span><BriefcaseBusiness aria-hidden size={15} className="shrink-0 text-muted" />{job.arrangement} · {job.employmentType} · {job.seniority}</span>
            <span className="font-medium text-navy">
              <Banknote aria-hidden size={15} className="shrink-0 text-muted" />
              {job.salaryMin != null && job.salaryMax != null
                ? `${job.currency} ${money.format(job.salaryMin)}–${money.format(job.salaryMax)} / ${job.payPeriod}`
                : "Salary not disclosed"}
            </span>
          </div>
          <ul aria-label="Skills" className="flex flex-wrap gap-1.5 pt-1">
            {job.skills.map((skill) => (
              <li key={skill}><Badge className="rounded-md border border-border bg-surface-secondary px-2.5 py-1 font-normal text-secondary-foreground">{skill}</Badge></li>
            ))}
          </ul>
        </div>
        <div className="flex w-full flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-secondary-foreground sm:w-auto sm:flex-col sm:items-end sm:justify-start sm:border-t-0 sm:pt-0">
          <div className="flex flex-wrap items-center gap-3">
            {profile && (
              <div className="flex items-center gap-2">
                <span className="relative grid size-11 shrink-0 place-items-center">
                  <svg aria-hidden="true" viewBox="0 0 44 44" className="absolute inset-0 size-full -rotate-90">
                    <circle cx="22" cy="22" r="19" fill="none" stroke="var(--color-surface-secondary)" strokeWidth="3.5" />
                    <circle cx="22" cy="22" r="19" fill="none" stroke="var(--color-teal-hover)" strokeWidth="3.5" strokeLinecap="round" pathLength={100} strokeDasharray="100" style={{ strokeDashoffset: 100 - profile.match }} className={motion.ring} />
                  </svg>
                  <span className="text-xs font-bold tabular-nums text-navy">{profile.match}%</span>
                </span>
                <span className="flex items-center gap-1 font-semibold text-ai-text"><Sparkles aria-hidden size={14} />Demo match</span>
              </div>
            )}
            <div className="relative z-20">
              <Button variant="outline" size="sm"
                className={`min-h-11 min-w-11 rounded-lg px-2.5 text-primary motion-safe:transition-all motion-safe:duration-fast motion-safe:active:scale-95 ${saved ? "border-primary/30 bg-primary/10" : "border-border hover:bg-primary/5"}`}
                disabled={!saved && job.closesAt < today}
                aria-pressed={saved} aria-label={`Save ${job.title}`} onClick={toggle}>
                <Bookmark key={String(saved)} aria-hidden fill={saved ? "currentColor" : "none"} className={saved ? motion.pop : ""} />
              </Button>
            </div>
          </div>
          <time dateTime={job.publishedAt}>Posted {dates.format(Date.parse(job.publishedAt))}</time>
          <time dateTime={job.closesAt}>Closes {dates.format(Date.parse(job.closesAt))}</time>
          <span aria-hidden="true" className="flex items-center gap-1 font-semibold text-primary">
            View details <ArrowRight size={14} className="motion-safe:transition-transform motion-safe:duration-fast motion-safe:group-hover:translate-x-1" />
          </span>
        </div>
      </article>
    </Card>
  );
}
