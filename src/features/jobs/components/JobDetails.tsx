import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Banknote, BriefcaseBusiness, ChartColumn, Clock, MapPin, Sparkles } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { demo } from "../services/demoCandidate";
import type { Job } from "../types/job";
import { formatDate, formatExperience, formatSalary } from "../utils/jobDetails";
import { JobActions } from "./JobActions";
import motion from "./jobMotion.module.css";

const panel = `rounded-xl p-4 shadow-sm md:p-5 ${motion.enter}`;
const chip = "items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-navy";
const link = "rq-focus rounded-md font-semibold text-primary no-underline hover:text-primary-hover motion-safe:transition-colors motion-safe:duration-fast";

function CompanyMark({ job, small = false }: { job: Job; small?: boolean }) {
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center overflow-hidden rounded-xl bg-accent font-bold text-navy shadow-sm ${small ? "size-10 md:size-11" : "size-11 text-lg md:size-14 md:text-xl"}`}>
      {job.companyLogo
        ? <Image src={job.companyLogo} alt="" width={60} height={60} />
        : job.companyInitials}
    </span>
  );
}

function ApplyButton() {
  return (
    <Button disabled aria-describedby="apply-info" className="grow px-6 disabled:border disabled:border-border disabled:bg-surface-secondary disabled:text-secondary-foreground disabled:opacity-100">
      Apply now
    </Button>
  );
}

function JobHeader({ job }: { job: Job }) {
  const status = demo[job.id]?.application;
  return (
    <Card className={`${panel} bg-linear-to-br from-surface via-surface to-primary/5 md:p-6`}>
      <header className="flex flex-wrap items-start gap-3 md:gap-4 lg:flex-nowrap">
        <CompanyMark job={job} />
        <div className="min-w-0 flex-1 basis-48">
          <h1 className="text-2xl font-bold leading-tight text-navy md:text-3xl">
            {job.title}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-secondary-foreground">
            <strong className="text-navy">{job.company}</strong>
            <span>· Posted <time dateTime={job.publishedAt}>{formatDate(job.publishedAt)}</time></span>
            <span>· {job.openings} {job.openings === 1 ? "opening" : "openings"}</span>
            {status && <Badge variant="information">Demo application · {status}</Badge>}
          </div>
          <div className="mt-4 flex flex-wrap gap-2 [&_svg]:size-4 [&_svg]:shrink-0">
            <Badge className={chip}><MapPin aria-hidden />{job.location}
              {job.location !== job.arrangement && ` · ${job.arrangement}`}
            </Badge>
            <Badge className={chip}><BriefcaseBusiness aria-hidden />{job.employmentType}</Badge>
            <Badge className={chip}><ChartColumn aria-hidden />{job.seniority}</Badge>
            <Badge className={`${chip} bg-primary/5 text-primary-hover`}><Banknote aria-hidden />{formatSalary(job)}</Badge>
            <Badge variant="warning" className={chip}>
              <Clock aria-hidden />Closes {formatDate(job.closesAt)}
            </Badge>
          </div>
        </div>
        <div className="flex w-full flex-wrap gap-2 lg:w-72">
          <JobActions id={job.id} title={job.title} closesAt={job.closesAt} />
          <ApplyButton />
        </div>
      </header>
    </Card>
  );
}

function MatchBanner({ job }: { job: Job }) {
  const profile = demo[job.id];
  if (!profile) return null;
  const total = job.mustHave?.length ?? 0;
  return (
    <Card className={`${panel} flex flex-wrap items-center gap-4 border-ai/20 bg-linear-to-br from-surface to-ai/5`}>
      <div className="relative grid size-14 shrink-0 place-items-center md:size-16">
        <svg aria-hidden="true" viewBox="0 0 64 64" className="absolute inset-0 size-full -rotate-90">
          <circle cx="32" cy="32" r="28" fill="none" stroke="var(--color-border)" strokeWidth="4.5" />
          <circle cx="32" cy="32" r="28" fill="none" stroke="var(--color-teal-hover)" strokeWidth="4.5" strokeLinecap="round" pathLength={100} strokeDasharray="100" style={{ strokeDashoffset: 100 - profile.match }} className={motion.ring} />
        </svg>
        <strong className="text-base tabular-nums text-navy">{profile.match}%</strong>
      </div>
      <div className="space-y-1">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-secondary-foreground">
          <Sparkles aria-hidden size={16} className="text-ai" />Demo match
        </h2>
        {total > 0 && profile.covered != null && (
          <div className="flex flex-wrap items-center gap-2">
            <strong>{profile.covered === total ? "Strong fit" : "Stretch role"}</strong>
            <Badge className="bg-accent/20 text-navy">{profile.covered} of {total} must-have skills</Badge>
          </div>
        )}
      </div>
      <div className="min-w-0 grow basis-64 border-t border-border pt-3 text-sm leading-relaxed text-secondary-foreground lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
        {profile.explanation && <p className="font-medium text-navy">{profile.explanation}</p>}
        <p>Illustrative score from sample data. No CV has been analysed.</p>
      </div>
    </Card>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className={panel}>
      <h2 className="mb-4 border-b border-border pb-2 text-base font-bold text-navy">{title}</h2>
      {children}
    </Card>
  );
}

function SkillList({ title, skills }: { title: string; skills?: string[] }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-navy">{title}</h3>
      {skills?.length ? (
        <ul className="space-y-1.5">
          {skills.map((name) => (
            <li key={name} className="rounded-lg border border-border bg-surface-secondary/70 px-3 py-2 font-medium text-navy">{name}</li>
          ))}
        </ul>
      ) : <p className="text-secondary-foreground">None listed</p>}
    </div>
  );
}

function Points({ title, items }: { title: string; items: string[] }) {
  if (!items?.length) return null;
  return (
    <Section title={title}>
      <ul className="list-disc space-y-2 pl-5 leading-relaxed marker:text-primary">
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </Section>
  );
}

function Summary({ job }: { job: Job }) {
  const rows = [
    ["Job reference", job.reference],
    ["Employment type", job.employmentType],
    ["Work arrangement", job.arrangement],
    ["Seniority", job.seniority],
    ["Experience", formatExperience(job)],
    ["Openings", job.openings],
    ["Closing date", formatDate(job.closesAt)],
  ];
  return (
    <Section title="Job summary">
      <dl className="mb-3 divide-y divide-border">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-2.5">
            <dt className="text-secondary-foreground">{label}</dt>
            <dd className="font-semibold text-navy">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex"><ApplyButton /></div>
      <p id="apply-info" className="mt-3 text-center text-xs text-secondary-foreground">
        Applications are unavailable in this demo.
      </p>
    </Section>
  );
}

export function JobDetails({ job, related }: { job: Job; related: Job[] }) {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-3 wrap-anywhere px-4 pb-8 pt-4 text-sm md:space-y-4 md:px-8">
      <Link href="/" aria-label="RecruitIQ home" className="rq-focus inline-block rounded-sm">
        <Image
          src="/recruitiq-logo.png"
          alt=""
          width={2172}
          height={724}
          sizes="(min-width: 768px) 154px, 128px"
          className="h-auto w-32 md:w-38.5"
        />
      </Link>
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-3 pb-1">
        <div>
          <Link href="/jobs" className="rq-focus text-secondary-foreground hover:underline">Find jobs</Link>
          <span aria-hidden> / </span><span aria-current="page">{job.title}</span>
        </div>
        <Link href="/jobs" className={`${link} inline-flex min-h-10 items-center gap-2 border border-border bg-surface px-3 hover:border-primary/40 hover:bg-primary/5`}>
          <ArrowLeft aria-hidden size={16} />Back to results
        </Link>
      </nav>
      <JobHeader job={job} />
      <MatchBanner job={job} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0 space-y-4">
          <Section title="About the role"><p className="leading-relaxed">{job.description}</p></Section>
          <Points title="What you’ll do" items={job.responsibilities} />
          <Section title="Skills">
            <div className="grid gap-4 sm:grid-cols-2">
              <SkillList title="Must-have" skills={job.mustHave} />
              <SkillList title="Nice-to-have" skills={job.niceToHave} />
            </div>
          </Section>
          <Points title="Qualifications" items={job.qualifications} />
          {!!job.benefits?.length && (
            <Section title="Benefits">
              <ul className="flex flex-wrap gap-2">
                {job.benefits.map((benefit) => <li key={benefit}><Badge className={chip}>{benefit}</Badge></li>)}
              </ul>
            </Section>
          )}
        </div>
        <aside className="min-w-0 space-y-4">
          <Summary job={job} />
          <Card className={`${panel} space-y-3`}>
  <div className="flex items-center gap-3">
    <CompanyMark job={job} small />

    <div className="min-w-0">
      <h2 className="text-base font-bold text-navy">
        {job.company}
      </h2>

      <p className="text-xs text-secondary-foreground">
        Hiring company
      </p>
    </div>
  </div>

  <p className="type-body-sm leading-relaxed text-secondary-foreground">
    Additional company information will be available
    once the company profile is connected.
  </p>

  <Button
    variant="outline"
    disabled
    className="w-full border-border"
  >
    View company profile
  </Button>
</Card>
          {related.length > 0 && (
            <Section title="Similar jobs">
              <ul className="space-y-2">
                {related.map((other) => {
                  const score = demo[other.id]?.match;
                  return (
                    <li key={other.id}>
                      <Link href={`/jobs/${other.id}`} className="rq-focus group flex flex-wrap items-start justify-between gap-2 rounded-lg border border-border p-3 no-underline hover:border-primary/40 hover:bg-primary/5 motion-safe:transition-colors motion-safe:duration-fast">
                        <span className="min-w-0 flex-1">
                          <strong className="wrap-anywhere group-hover:text-primary">{other.title}</strong>
                          <span className="block text-xs text-secondary-foreground">{other.company} · {other.location}</span>
                        </span>
                        <span className="flex flex-wrap items-center gap-1.5">
                          {score != null && <Badge className="shrink-0 rounded-full bg-accent/20 px-2 text-navy">Demo {score}%</Badge>}
                          <ArrowRight aria-hidden size={14} className="shrink-0 text-primary motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Section>
          )}
        </aside>
      </div>
    </main>
  );
}
