"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/utils/cn";
import { cvService } from "../../services/cvService";
import type { CvSnapshotDetail } from "../../types/cvHistory";
import type { ParsedProfile } from "../../types/cvReview";
import { toCvApiError } from "../../utils/cvErrors";
import { AwardIcon, BoltIcon, BriefcaseIcon, CapIcon, LoaderIcon, LockIcon, TextIcon, UserIcon, XIcon } from "../CvIcons";
import { CvPreviewPanel } from "../review/CvPreviewPanel";
import { formatDateTime } from "../list/CvListKit";
import s from "../list/MyCvs.module.css";

const month = (ym: string | null) =>
  ym ? new Date(`${ym}-01T00:00:00`).toLocaleDateString(undefined, { month: "short", year: "numeric" }) : null;

function Block({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-surface p-4">
      <h3 className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-foreground">
        <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">{icon}</span>
        {title}
      </h3>
      {children}
    </section>
  );
}

const None = () => <p className="text-sm text-secondary-foreground">Nothing was included.</p>;

function FrozenDetails({ profile }: { profile: ParsedProfile }) {
  const p = profile.personalInfo;
  return (
    <div className="space-y-3">
      <Block icon={<UserIcon width={14} height={14} />} title="Personal details">
        <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
          {[
            ["Full name", p.fullName.value],
            ["Email", p.email.value],
            ["Phone", p.phone.value],
            ["City / country", p.location.value],
          ].map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt className="text-xs text-secondary-foreground">{k}</dt>
              <dd className="truncate font-medium text-foreground">{v || "—"}</dd>
            </div>
          ))}
        </dl>
      </Block>

      <Block icon={<TextIcon width={14} height={14} />} title="Summary">
        {profile.professionalSummary.value ? <p className="text-sm text-foreground">{profile.professionalSummary.value}</p> : <None />}
      </Block>

      <Block icon={<BriefcaseIcon width={14} height={14} />} title="Experience">
        {profile.workExperience.length ? (
          <ul className="space-y-3">
            {profile.workExperience.map((e) => (
              <li key={e.id} className="border-l-2 border-primary/30 pl-3">
                <p className="text-sm font-semibold text-foreground">{e.roleTitle}</p>
                <p className="text-xs text-secondary-foreground">
                  {e.company} · {e.startDate ? `${month(e.startDate)} – ${e.isCurrent ? "Present" : (month(e.endDate) ?? "?")}` : (e.rawDateText ?? "Dates not given")}
                </p>
                {e.responsibilities && <p className="mt-1 text-sm text-foreground">{e.responsibilities}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <None />
        )}
      </Block>

      <Block icon={<CapIcon width={14} height={14} />} title="Education">
        {profile.education.length ? (
          <ul className="space-y-2">
            {profile.education.map((e) => (
              <li key={e.id}>
                <p className="text-sm font-semibold text-foreground">{[e.degree, e.major].filter(Boolean).join(" in ")}</p>
                <p className="text-xs text-secondary-foreground">
                  {e.institution}
                  {e.gradYear ? ` · ${e.gradYear}` : ""}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <None />
        )}
      </Block>

      <Block icon={<BoltIcon width={14} height={14} />} title={`Skills (${profile.skills.length})`}>
        {profile.skills.length ? (
          <ul className="flex flex-wrap gap-1.5">
            {profile.skills.map((k) => (
              <li key={k.id} className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                {k.name}
                {k.yearsUsed ? <span className="text-primary/70"> · {k.yearsUsed}y</span> : null}
              </li>
            ))}
          </ul>
        ) : (
          <None />
        )}
      </Block>

      <Block icon={<AwardIcon width={14} height={14} />} title="Certifications">
        {profile.certifications.length ? (
          <ul className="space-y-1.5">
            {profile.certifications.map((c) => (
              <li key={c.id} className="text-sm">
                <span className="font-semibold text-foreground">{c.name}</span>
                <span className="text-secondary-foreground">
                  {" "}
                  · {c.issuer}
                  {c.year ? ` (${c.year})` : ""}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <None />
        )}
      </Block>
    </div>
  );
}

/** Side panel showing one locked copy exactly as it was sent. Read-only. */
export function SnapshotPanel({ snapshotId, onClose }: { snapshotId: string | null; onClose: () => void }) {
  const [snap, setSnap] = useState<CvSnapshotDetail | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"file" | "details">("file");
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!snapshotId) return;
    let live = true;
    setSnap(null);
    setError("");
    setTab("file");
    cvService
      .getSnapshot(snapshotId)
      .then((d) => live && setSnap(d))
      .catch((err) => live && setError(toCvApiError(err).message));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      live = false;
      document.removeEventListener("keydown", onKey);
    };
  }, [snapshotId, onClose]);

  if (!snapshotId) return null;
  const app = snap?.application;

  return (
    <div className={cn(s.backdrop, "fixed inset-0 z-50 flex justify-end")} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="snap-title"
        className={cn(s.drawer, "flex h-full w-full max-w-3xl flex-col bg-surface-secondary shadow-2xl")}
      >
        <header className="flex items-start justify-between gap-3 bg-[#101D36] px-5 py-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8B5CF6]/20 px-2.5 py-0.5 text-xs font-semibold text-[#C4B5FD]">
              <LockIcon width={11} height={11} /> Locked copy · can&apos;t be changed
            </span>
            <h2 id="snap-title" className="mt-2 truncate text-lg font-semibold text-white">
              {snap ? (app?.companyName ? `Sent to ${app.companyName}` : "Sent with an application") : "Locked copy"}
            </h2>
            {snap && (
              <p className="truncate text-xs text-slate-300">
                {[app?.jobTitle, `Applied ${formatDateTime(snap.createdAt)}`, app?.reference].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rq-focus rounded-full p-2 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <XIcon width={18} height={18} />
          </button>
        </header>

        {error ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
            <p className="font-semibold text-foreground">We couldn&apos;t open this locked copy</p>
            <p className="text-sm text-secondary-foreground">{error}</p>
          </div>
        ) : !snap ? (
          <div className="flex flex-1 items-center justify-center gap-2 text-sm text-secondary-foreground">
            <LoaderIcon width={16} height={16} className="motion-safe:animate-spin" /> Opening locked copy…
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-5 py-2.5">
              <div role="tablist" aria-label="Locked copy" className="flex gap-1 rounded-lg bg-surface-secondary p-1">
                {(
                  [
                    ["file", "CV file"],
                    ["details", "Details sent"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    role="tab"
                    type="button"
                    aria-selected={tab === key}
                    onClick={() => setTab(key)}
                    className={cn(
                      "rq-focus rounded-md px-3.5 py-1.5 text-sm font-semibold",
                      tab === key ? "bg-surface text-foreground shadow-sm" : "text-secondary-foreground hover:text-foreground",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="truncate text-xs text-secondary-foreground">
                {snap.versionName} · {snap.originalFileName}
              </p>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {tab === "file" ? (
                <div className="h-full min-h-[480px]">
                  <CvPreviewPanel
                    key={snap.id}
                    cvId={snap.cvDocumentId}
                    fileName={snap.originalFileName}
                    fileType={snap.fileType}
                    page={1}
                    loadFile={() => cvService.getSnapshotFile(snap.id)}
                  />
                </div>
              ) : (
                <FrozenDetails profile={snap.profile} />
              )}
            </div>

            <footer className="border-t border-border bg-surface px-5 py-3 text-xs text-secondary-foreground">
              This is exactly what {app?.companyName ?? "the employer"} received. Changes you make to your CV later don&apos;t change it.
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}