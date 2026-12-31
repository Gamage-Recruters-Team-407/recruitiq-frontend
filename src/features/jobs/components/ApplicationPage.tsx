"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, Info } from "lucide-react";
import { Skeleton } from "@/components/ui";
import { useApplications } from "../hooks/useApplications";
import { cvs, eligible, type Receipt } from "../services/application";
import { getPublishedJobById } from "../services/mockJobs";
import { localDay } from "../utils/savedJobs";
import { ApplicationWizard } from "./ApplicationWizard";
import motion from "./jobMotion.module.css";
import styles from "./application.module.css";

const browse = <Link className="rq-focus inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-surface px-5 font-semibold hover:bg-surface-secondary" href="/jobs">Browse more jobs</Link>;

function Confirmation({ receipt, role, existing }: { receipt: Receipt; role: string; existing: boolean }) {
  const cv = cvs.find(item => item.id === receipt.cvId)!;
  const date = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo",
  }).format(new Date(receipt.submittedAt));

  return (
    <section className={`mx-auto max-w-xl rounded-xl border border-border bg-surface p-5 text-center sm:max-w-2xl sm:p-9 ${motion.enter}`}>
      <div className="mx-auto grid size-16 place-items-center rounded-full bg-success/15 text-success-text">
        <Check aria-hidden size={34} strokeWidth={3} className={styles.check} />
      </div>
      <h1 className="type-page-title mt-4">{existing ? "You already applied in this demo" : "Demo application submitted"}</h1>
      <p className="mt-2 text-secondary-foreground">{role}</p>
      <dl className="my-5 divide-y divide-border rounded-xl border border-border px-4 py-1 text-left">
        {[
          ["Application reference", receipt.reference],
          ["Submitted (Sri Lanka)", date],
          ["Selected CV", `${cv.name} · v${cv.version}`],
          ["Status", <span key="status" className="rounded-full bg-info/10 px-3 py-1 text-xs text-info-text">● {receipt.status}</span>],
        ].map(([label, value]) => (
          <div key={String(label)} className="flex flex-wrap justify-between gap-2 py-3">
            <dt className="text-secondary-foreground">{label}</dt>
            <dd className="min-w-0 font-semibold wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="flex gap-3 rounded-lg bg-ai/10 p-4 text-left text-[13px]">
        <Info aria-hidden size={18} className="shrink-0 text-ai-text" />
        This is a synthetic receipt. Nothing was sent to the employer. Tracking opens a placeholder until the application service is connected.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link className="rq-focus inline-flex min-h-11 items-center rounded-lg bg-primary px-5 font-semibold text-inverse hover:bg-primary-hover motion-safe:active:scale-95"
          href={`/candidate/applications/${encodeURIComponent(receipt.reference)}`}>Track this application</Link>
        {browse}
      </div>
    </section>
  );
}

export function ApplicationPage({ confirmation = false }: { confirmation?: boolean }) {
  const { id } = useParams<{ id: string }>();
  const { ready, unavailable, byJob } = useApplications();
  const [today, setToday] = useState("");
  useEffect(() => {
    const refresh = () => setToday(localDay(new Date()));
    const timer = window.setInterval(refresh, 30000);
    const initial = window.setTimeout(refresh, 0);
    return () => { clearInterval(timer); clearTimeout(initial); };
  }, []);
  const job = getPublishedJobById(id);
  const receipt = byJob.get(id);
  const error = unavailable ? "Demo storage is unavailable. Check your browser storage settings."
    : confirmation ? "No demo application was found for this job."
    : "This job is closed or unavailable.";

  return (
    <main className={`mx-auto w-full max-w-7xl space-y-5 px-4 py-7 text-sm text-navy md:px-8 ${motion.detailsPageEnter}`}>
      <nav aria-label="Breadcrumb" className="flex flex-wrap justify-between gap-3 text-[13px] text-secondary-foreground">
        <span>Candidate portal / <Link href="/jobs" className="rq-focus hover:underline">Find jobs</Link> / {confirmation ? "Confirmation" : "Apply"}</span>
        {job && <Link className="rq-focus font-semibold text-primary-hover hover:underline" href={`/jobs/${id}`}>← Back to job details</Link>}
      </nav>
      {!ready || !today ? <Skeleton className="h-64" /> : receipt ? (
        <Confirmation existing={!confirmation} receipt={receipt} role={job ? `${job.title} at ${job.company}` : id} />
      ) : !confirmation && !unavailable && job && eligible(job, today) ? (
        <ApplicationWizard key={id} job={job} />
      ) : (
        <section className="space-y-4 rounded-xl border border-border bg-surface p-6">
          <h1 className="text-xl font-bold">{error}</h1>{browse}
        </section>
      )}
    </main>
  );
}
