"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Card } from "@/components/ui";
import { cn } from "@/utils/cn";
import { useCvReview } from "../../hooks/useCvReview";
import { countFields, type SectionKey } from "../../utils/reviewIssues";
import { AlertIcon, ArrowRightIcon, CheckIcon, LoaderIcon } from "../CvIcons";
import styles from "../CvUpload.module.css";
import { UploadStepper } from "../UploadStepper";
import { CvPreviewPanel } from "./CvPreviewPanel";
import { EducationSection, ExperienceSection } from "./ExperienceSection";
import { PersonalSection, SummarySection } from "./PersonalSection";
import { ReviewActionBar } from "./ReviewActionBar";
import { ReviewHero } from "./ReviewHero";
import type { SectionProps } from "./ReviewKit";
import { CertificationsSection, SkillsSection } from "./SkillsSection";

const SECTIONS: { key: SectionKey; label: string }[] = [
  { key: "personal", label: "Personal" },
  { key: "summary", label: "Summary" },
  { key: "experience", label: "Experience" },
  { key: "education", label: "Education" },
  { key: "skills", label: "Skills" },
  { key: "certifications", label: "Certifications" },
];

function Banner({ tone, title, children }: { tone: "warning" | "error" | "success"; title: string; children: React.ReactNode }) {
  const toneClass = { warning: "bg-warning/15 text-warning-text", error: "bg-error/10 text-error-text", success: "bg-success/10 text-success-text" }[tone];
  return (
    <div className={cn("flex gap-3 rounded-card p-4", toneClass)}>
      {tone === "success" ? <CheckIcon width={20} height={20} className="shrink-0" /> : <AlertIcon width={20} height={20} className="shrink-0" />}
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-0.5 text-sm">{children}</p>
      </div>
    </div>
  );
}

export function VerifyCvClient() {
  const router = useRouter();
  const cvId = useSearchParams().get("id");
  const r = useCvReview(cvId);
  const [page, setPage] = useState(1);
  const [justVerified, setJustVerified] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const issuesBySection = useMemo(() => {
    const map = Object.fromEntries(SECTIONS.map((s) => [s.key, [] as typeof r.issues])) as Record<SectionKey, typeof r.issues>;
    r.issues.forEach((i) => map[i.section].push(i));
    return map;
  }, [r.issues]);

  // Stop showing the success card once the user changes something again
  useEffect(() => {
    if (r.dirty) setJustVerified(false);
  }, [r.dirty]);

  const goTo = (key: string) => document.getElementById(key)?.scrollIntoView({ behavior: "smooth", block: "start" });

  if (r.loadState === "loading") {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-7xl items-center justify-center gap-2 px-4 text-sm text-secondary-foreground">
        <LoaderIcon width={18} height={18} className="motion-safe:animate-spin" /> Loading what AI found…
      </div>
    );
  }

  if (r.loadState === "error" || !r.review || !r.profile) {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-16">
        <Card className="p-8 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-error/10 text-error-text">
            <AlertIcon width={22} height={22} />
          </span>
          <h1 className="mt-4 text-lg font-semibold text-foreground">We couldn&apos;t open this review</h1>
          <p className="mt-1 text-sm text-secondary-foreground">{r.loadError}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="outline" onClick={() => router.push("/candidate/cv-management")}>
              Go to My CVs
            </Button>
            {cvId && <Button onClick={r.reload}>Try again</Button>}
          </div>
        </Card>
      </div>
    );
  }

  const { review, profile } = r;
  const status = review.cv.parsingStatus;
  const verified = status === "VERIFIED";
  const disabled = !!r.saving;

  const sectionProps = (key: SectionKey): SectionProps => ({
    profile,
    update: r.update,
    markReviewed: r.markReviewed,
    reviewed: r.reviewed,
    issues: issuesBySection[key],
    threshold: r.threshold,
    onOpenPage: setPage,
    disabled,
  });

  const verify = async () => {
    const ok = await r.save("verify");
    if (ok) {
      setJustVerified(true);
      topRef.current?.scrollIntoView({ behavior: "smooth" });
    } else if (r.issues.length) {
      goTo(r.issues[0].section);
    }
  };

  return (
    <div ref={topRef} className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <ReviewHero review={review} fieldCount={countFields(profile)} issueCount={r.issues.length} />
      <UploadStepper phase="done" status={verified ? "VERIFIED" : "PENDING_REVIEW"} />

      {justVerified && verified ? (
        <div className="flex flex-wrap items-center gap-4 rounded-card border border-success/30 bg-success/10 p-5">
          <span className={cn("flex size-12 items-center justify-center rounded-full bg-success text-white", styles.pop)}>
            <CheckIcon width={24} height={24} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold text-success-text">Your CV is verified</p>
            <p className="text-sm text-foreground">Your profile is now ready for AI job matching.</p>
          </div>
          <Button variant="outline" onClick={() => router.push("/candidate/cv-management")}>
            Go to My CVs
          </Button>
          <Button rightIcon={<ArrowRightIcon />} onClick={() => router.push("/jobs")}>
            Find jobs
          </Button>
        </div>
      ) : verified ? (
        <Banner tone="success" title="This CV is already verified">
          You can still change anything below. Confirm again to update your verified profile.
        </Banner>
      ) : status === "PARTIAL" ? (
        <Banner tone="warning" title="Some parts of your CV were hard to read">
          AI filled in what it could. Please check each section and add anything that&apos;s missing.
        </Banner>
      ) : status === "FAILED" ? (
        <Banner tone="error" title="AI couldn't read this CV">
          You can fill in your details by hand below, or upload a clearer file.
        </Banner>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Original CV, stays in view while you scroll the fields */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)]">
            <CvPreviewPanel cvId={review.cv.id} fileName={review.cv.originalFileName} fileType={review.cv.fileType} page={page} />
          </div>
        </div>

        <div className="space-y-5 lg:col-span-7">
          {/* Section shortcuts with what's left to check */}
          <nav aria-label="Sections" className="flex flex-wrap gap-2">
            {SECTIONS.map((s) => {
              const n = issuesBySection[s.key].length;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => goTo(s.key)}
                  className={cn(
                    "rq-focus inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold motion-safe:transition-colors",
                    n ? "border-[#F59E0B]/50 bg-[#FFFBEB] text-warning-text" : "border-border bg-surface text-secondary-foreground hover:bg-surface-secondary",
                  )}
                >
                  {n ? (
                    <span className="flex size-4 items-center justify-center rounded-full bg-[#F59E0B] text-[10px] text-white">{n}</span>
                  ) : (
                    <CheckIcon width={12} height={12} className="text-success-text" />
                  )}
                  {s.label}
                </button>
              );
            })}
          </nav>

          <PersonalSection {...sectionProps("personal")} />
          <SummarySection {...sectionProps("summary")} />
          <ExperienceSection {...sectionProps("experience")} />
          <EducationSection {...sectionProps("education")} />
          <SkillsSection {...sectionProps("skills")} />
          <CertificationsSection {...sectionProps("certifications")} />

          <p className="text-xs text-secondary-foreground">
            AI only reads what&apos;s written in your CV. It doesn&apos;t guess missing details.
            {review.parserModelVersion && <> Parser version {review.parserModelVersion}.</>}{" "}
            <Link href="/candidate/cv-management" className="font-semibold text-primary hover:underline">
              Back to My CVs
            </Link>
          </p>
        </div>
      </div>

      <ReviewActionBar
        issueCount={r.issues.length}
        dirty={r.dirty}
        verified={verified}
        draftSavedAt={review.draftSavedAt}
        saving={r.saving}
        error={r.actionError}
        onFirstIssue={() => r.issues[0] && goTo(r.issues[0].section)}
        onSaveDraft={() => r.save("draft")}
        onVerify={verify}
      />
    </div>
  );
}