import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Banknote, BriefcaseBusiness, ChartColumn, Check, Clock, MapPin, Sparkles } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { bookmarkProfiles as demo } from "../services/demoCandidate";
import type { Job } from "../types/job";
import { formatDate, formatExperience, formatSalary } from "../utils/jobDetails";
import { JobActions, JobApplyButton } from "./JobActions";
import { JobDetailsInteractions } from "./JobDetailsInteractions";
import { MatchRing } from "./MatchRing";
import { RevealSection } from "./RevealSection";
import { questionsFor } from "../services/application";
import { ScreeningPreview, type ScreeningPreviewQuestion } from "./ScreeningPreview";
import motion from "./jobMotion.module.css";

const panel = "rounded-xl p-4 shadow-sm md:p-5";
const chip = "items-center gap-1.5 rounded-md px-2.5 py-1 text-[11.5px] font-medium text-navy";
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

function JobHeader({ job }: { job: Job }) {
  const status = demo[job.id]?.application;
  return (
    <div data-job-hero>
      <Card className={`${panel} ${motion.heroAmbient} md:p-6`}>
        <header className="flex flex-wrap items-start gap-3 md:gap-4 lg:flex-nowrap">
          <CompanyMark job={job} />
          <div className="min-w-0 flex-1 basis-48">
            <h1 className="text-xl font-bold leading-snug tracking-[-0.02em] text-navy md:text-[23px]">
              {job.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px] text-secondary-foreground">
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
            <JobApplyButton id={job.id} closesAt={job.closesAt} application={status} />
          </div>
        </header>
      </Card>
    </div>
  );
}

function MatchBanner({ job }: { job: Job }) {
  const profile = demo[job.id];
  if (!profile) return null;
  const total = job.mustHave?.length ?? 0;
  return (
    <Card className={`${panel} flex flex-wrap items-center gap-4 border-ai/20 bg-linear-to-br from-surface to-ai/5`}>
      <MatchRing score={profile.match} size={60} strokeWidth={4.5} animateCount />
      <div className="space-y-1">
        <h2 className="flex items-center gap-2 text-[13px] font-semibold text-secondary-foreground">
          <Sparkles aria-hidden size={16} className="text-ai" />Demo match
        </h2>
        {total > 0 && profile.covered != null && (
          <div className="flex flex-wrap items-center gap-2">
            <strong>{profile.covered === total ? "Strong fit" : "Stretch role"}</strong>
            <Badge className="bg-accent/20 text-navy">{profile.covered} of {total} must-have skills</Badge>
          </div>
        )}
      </div>
      <div className="min-w-0 grow basis-64 border-t border-border pt-3 text-[13.5px] leading-[1.68] text-secondary-foreground lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
        {profile.explanation && <p className="font-medium text-navy">{profile.explanation}</p>}
        <p>Illustrative score from sample data. No CV has been analysed.</p>
      </div>
    </Card>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <RevealSection>
      <Card className={panel}>
        <h2 className="mb-3 border-b border-border pb-2 text-[14.5px] font-bold text-navy">{title}</h2>
        {children}
      </Card>
    </RevealSection>
  );
}

// Optional text comparison; not an AI evaluation or verified competency.
function skillMatches(name: string, candidateSkills: readonly string[]) {
  const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, " ");
  const required = normalize(name);
  if (!required) return false;
  return candidateSkills.some((skill) => {
    const candidate = normalize(skill);
    if (!candidate) return false;
    if (candidate === required) return true;
    // Phrase overlap, not arbitrary character substrings (Java vs JavaScript).
    return (required.length >= 4 && ` ${candidate} `.includes(` ${required} `))
      || (candidate.length >= 4 && ` ${required} `.includes(` ${candidate} `));
  });
}

function SkillList({ title, skills, candidateSkills }: {
  title: string;
  skills?: string[];
  candidateSkills?: readonly string[];
}) {
  return (
    <div>
      <h3 className="mb-2 text-[13px] font-semibold text-navy">{title}</h3>
      {skills?.length ? (
        <ul className="space-y-2">
          {skills.map((name, index) => {
            const matched = candidateSkills === undefined ? undefined : skillMatches(name, candidateSkills);
            return (
              <li key={name} className="rounded-lg border border-border bg-surface-secondary/70 px-3 py-2 text-[13px] font-medium text-navy">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>{name}</span>
                  {matched !== undefined && (
                    <span className={`flex items-center gap-1 text-[11.5px] ${matched ? "text-teal-hover" : "text-secondary-foreground"}`}>
                      {matched && <Check aria-hidden size={14} />}{matched ? "Matched" : "Not matched"}
                    </span>
                  )}
                </div>
                {matched !== undefined && (
                  <div aria-hidden="true" className="mt-2 h-1 overflow-hidden rounded-full bg-border">
                    {matched && <div className={`h-full w-full rounded-full bg-teal-hover ${motion.fill}`} style={{ animationDelay: `${index * 60}ms`, animationFillMode: "backwards" }} />}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : <p className="text-secondary-foreground">None listed</p>}
    </div>
  );
}

function Points({ title, items }: { title: string; items: string[] }) {
  if (!items?.length) return null;
  return (
    <Section title={title}>
      <ul className="max-w-[70ch] list-disc space-y-2 pl-5 text-[13.5px] leading-[1.68] marker:text-primary">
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
      <dl className="mb-3 divide-y divide-border text-[13px]">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-2">
            <dt className="text-secondary-foreground">{label}</dt>
            <dd className="font-semibold text-navy">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex"><JobApplyButton id={job.id} closesAt={job.closesAt} application={demo[job.id]?.application} /></div>
      <p id="apply-info" className="mt-3 text-center text-xs text-secondary-foreground">
        Demo only. No application is sent to the employer.
      </p>
    </Section>
  );
}

export function JobDetails({ job, related, candidateSkills, screeningQuestions }: {
  job: Job;
  related: Job[];
  candidateSkills?: readonly string[];
  screeningQuestions?: readonly ScreeningPreviewQuestion[];
}) {
  const allSkills = [...job.mustHave, ...job.niceToHave];
  const matchedCount = candidateSkills === undefined ? undefined : allSkills.filter((skill) => skillMatches(skill, candidateSkills)).length;

  return (
    <JobDetailsInteractions key={job.id} job={{
      id: job.id, title: job.title, companyInitials: job.companyInitials,
      companyLogo: job.companyLogo, salary: formatSalary(job),
      closesAt: job.closesAt, application: demo[job.id]?.application,
    }}>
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
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-3 pb-1 text-xs">
        <div>
          <Link href="/jobs" className="rq-focus text-secondary-foreground hover:text-primary">Find jobs</Link>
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
          <Section title="About the role"><p className="max-w-[70ch] text-[13.5px] leading-[1.68]">{job.description}</p></Section>
          <Points title="What you’ll do" items={job.responsibilities} />
          <Section title="Skills">
            <p className="mb-3 text-xs text-secondary-foreground">
              {matchedCount === undefined
                ? "Profile skill comparison is not available in this demo."
                : `${matchedCount} of ${allSkills.length} listed skills matched by text comparison. Not a verified competency assessment.`}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <SkillList title="Must-have" skills={job.mustHave} candidateSkills={candidateSkills} />
              <SkillList title="Nice-to-have" skills={job.niceToHave} candidateSkills={candidateSkills} />
            </div>
          </Section>
          <Points title="Qualifications" items={job.qualifications} />
          {!!job.benefits?.length && (
            <Section title="Benefits">
              <ul className="grid gap-2 sm:grid-cols-2">
                {job.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2.5 text-[13px] hover:border-primary/30 hover:bg-primary/5 motion-safe:transition-[transform,border-color,background-color] motion-safe:hover:-translate-y-0.5">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent/15 text-teal-hover"><Check aria-hidden size={14} /></span>
                    {benefit}
                  </li>
                ))}
              </ul>
            </Section>
          )}
          <RevealSection><ScreeningPreview questions={screeningQuestions ?? questionsFor(job)} /></RevealSection>
        </div>
        <aside className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-6.5rem)] lg:overflow-y-auto lg:rounded-xl lg:p-1">
          <Summary job={job} />
          <Card className={`${panel} space-y-3`}>
              <div className="flex items-center gap-3">
                <CompanyMark job={job} small />

                <div className="min-w-0">
                  <h2 className="text-[14.5px] font-bold text-navy">
                    {job.company}
                  </h2>

                  <p className="text-xs text-secondary-foreground">
                    Hiring company
                  </p>
                </div>
              </div>

              <p className="text-[13px] leading-[1.68] text-secondary-foreground">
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
                      <Link href={`/jobs/${other.id}`} className="rq-focus group flex flex-wrap items-start justify-between gap-2 rounded-lg border border-border p-3 no-underline hover:border-primary/40 hover:bg-primary/5 motion-safe:transition-[transform,border-color,background-color] motion-safe:duration-fast motion-safe:hover:-translate-y-0.5">
                        <span className="min-w-0 flex-1 text-[13px]">
                          <strong className="wrap-anywhere group-hover:text-primary">{other.title}</strong>
                          <span className="block text-[11.5px] text-secondary-foreground">{other.company} · {other.location}</span>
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
    </JobDetailsInteractions>
  );
}
