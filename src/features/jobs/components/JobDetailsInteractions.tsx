"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { JobApplyButton, JobBookmarkButton } from "./JobActions";
import motion from "./jobMotion.module.css";

type JobBar = {
  id: string;
  title: string;
  companyInitials: string;
  companyLogo?: string;
  salary: string;
  closesAt: string;
  application?: string;
};

export function JobDetailsInteractions({ job, children }: { job: JobBar; children: ReactNode }) {
  const main = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const hero = main.current?.querySelector<HTMLElement>("[data-job-hero]");
    if (!hero) return;
    // This keyed page starts a fresh reading session for each job.
    window.scrollTo(0, 0);
    let frame = 0;
    let previous = false;

    const update = () => {
      frame = 0;
      const root = document.documentElement;
      const max = Math.max(0, root.scrollHeight - window.innerHeight);
      const ratio = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
      if (progress.current) progress.current.style.transform = `scaleX(${ratio})`;
      const next = hero.getBoundingClientRect().bottom <= 2;
      if (next !== previous) {
        previous = next;
        setPastHero(next);
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };

    const intersection = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(schedule, { threshold: 0 }) : undefined;
    intersection?.observe(hero);
    const resize = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : undefined;
    if (main.current) resize?.observe(main.current);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      intersection?.disconnect();
      resize?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [job.id]);

  return (
    <>
      {/* The current standalone page has no shared sticky utility header. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 print:hidden">
        <div ref={progress} className={`h-full w-full ${motion.progress}`} />
      </div>

      {pastHero && (
        <div className={`fixed inset-x-0 top-0.5 z-40 hidden border-b border-border bg-surface shadow-md lg:block print:hidden ${motion.slideDown}`}>
          <div className="mx-auto flex min-h-16 max-w-7xl items-center gap-3 px-8 py-2">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-accent font-bold text-navy">
              {job.companyLogo ? <Image src={job.companyLogo} width={40} height={40} alt="" /> : job.companyInitials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-navy">{job.title}</p>
              <p className="truncate text-xs text-secondary-foreground">{job.salary}</p>
            </div>
            <JobBookmarkButton id={job.id} title={job.title} closesAt={job.closesAt} compact />
            <JobApplyButton id={job.id} closesAt={job.closesAt} application={job.application} compact />
          </div>
        </div>
      )}

      <main ref={main} className={`mx-auto w-full max-w-7xl space-y-3 wrap-anywhere px-4 pt-4 text-[13.5px] md:space-y-4 md:px-8 ${motion.detailsMain} ${motion.detailsPageEnter}`}>
        {children}
      </main>

      {pastHero && (
        <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface px-4 pt-3 shadow-lg lg:hidden print:hidden ${motion.mobileSafe} ${motion.slideUp}`}>
          <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-navy">{job.title}</p>
              <p className="text-xs text-secondary-foreground">{job.salary}</p>
            </div>
            <JobBookmarkButton id={job.id} title={job.title} closesAt={job.closesAt} compact />
            <div className="col-span-2 flex">
              <JobApplyButton id={job.id} closesAt={job.closesAt} application={job.application} compact={false} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
