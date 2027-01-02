"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Badge, Button, Card } from "@/components/ui";
import { cn } from "@/utils/cn";
import { useCvUpload } from "../hooks/useCvUpload";
import { cvService } from "../services/cvService";
import type { CvDocument } from "../types/cv";
import { ArrowRightIcon } from "./CvIcons";
import { CvDropzone } from "./CvDropzone";
import { CvHero } from "./CvHero";
import { UploadChecklist } from "./UploadChecklist";
import { UploadHelpPanel } from "./UploadHelpPanel";
import { UploadResultCard } from "./UploadResultCard";
import { UploadStepper } from "./UploadStepper";

const QUICK_NAMES = ["Software Engineer CV", "Internship CV", "Data Analyst CV", "General CV"];

export function UploadCvClient() {
  const router = useRouter();
  const upload = useCvUpload();
  const { phase, cv, status, error } = upload;

  const [file, setFile] = useState<File | null>(null);
  const [versionName, setVersionName] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);
  const [nameError, setNameError] = useState("");
  const [cvs, setCvs] = useState<CvDocument[] | null>(null);
  const [limit, setLimit] = useState(5);

  // Load the candidate's CVs for the shelf and the "3 / 5" counter.
  // Runs again after an upload and when AI finishes, so the shelf stays current.
  useEffect(() => {
    let active = true;
    cvService
      .listMyCvs()
      .then((r) => {
        if (!active) return;
        setCvs(r.items);
        setLimit(r.limit);
        if (r.items.length === 0) setIsPrimary(true); // first CV becomes primary
      })
      .catch(() => active && setCvs([]));
    return () => {
      active = false;
    };
  }, [cv, phase]);

  const busy = phase === "validating" || phase === "uploading";
  const saved = phase === "processing" || phase === "done";
  const showChecks = !!file && phase !== "idle";
  const versions = cvs ? { used: cvs.length, limit } : null;
  const limitReached = !!versions && versions.used >= versions.limit && !cv;
  const finished =
    phase === "done" && (status === "PENDING_REVIEW" || status === "PARTIAL" || status === "VERIFIED" || status === "FAILED");

  const onSelectFile = (f: File) => {
    setFile(f);
    if (phase !== "idle") upload.reset();
  };

  const submit = () => {
    if (!versionName.trim()) {
      setNameError("Give this CV version a name.");
      return;
    }
    if (!file) return;
    upload.start({ file, versionName, isPrimary });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit();
  };

  const uploadAnother = () => {
    upload.reset();
    setFile(null);
    setVersionName("");
    setIsPrimary(false);
  };

  const cardBadge =
    phase === "error" ? (
      <Badge variant="error">Failed</Badge>
    ) : saved && !finished ? (
      <span className="inline-flex rounded-full bg-[#8B5CF6]/10 px-3 py-1 text-xs font-semibold text-[#7C3AED]">AI reading</span>
    ) : busy ? (
      <Badge variant="information">Uploading</Badge>
    ) : null;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <CvHero versions={versions} />

      <UploadStepper phase={phase} status={status} />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="flex flex-col lg:col-span-2">
          <div className="flex flex-1 flex-col gap-5 p-6 sm:p-7">
            {finished && file && status ? (
              <div className="flex flex-1 items-center justify-center">
                <UploadResultCard
                  status={status as "PENDING_REVIEW" | "PARTIAL" | "VERIFIED" | "FAILED"}
                  fileName={file.name}
                  onAnother={uploadAnother}
                  onMyCvs={() => router.push("/candidate/cv-management")}
                  onReview={cv ? () => router.push(`/candidate/cv-management/verification?id=${cv.id}`) : undefined}
                />
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">{saved ? "Your CV" : "Choose your CV"}</h2>
                    <p className="text-sm text-secondary-foreground">
                      {saved ? "This page updates by itself while AI reads your CV." : "Give it a name so you can find it later."}
                    </p>
                  </div>
                  {cardBadge}
                </div>

                {limitReached && (
                  <p role="alert" className="rounded-2xl bg-warning/15 px-4 py-3 text-sm text-warning-text">
                    You already have {versions?.limit} CV versions.{" "}
                    <Link href="/candidate/cv-management" className="font-semibold underline">
                      Archive or delete one in My CVs
                    </Link>{" "}
                    to upload a new one.
                  </p>
                )}

                {!saved && (
                  <form onSubmit={onSubmit} className="flex flex-1 flex-col gap-4" noValidate>
                    <CvDropzone
                      file={file}
                      onSelect={onSelectFile}
                      disabled={busy || limitReached}
                      className={showChecks ? undefined : "flex-1"}
                    />

                    <div>
                      <label htmlFor="cv-version-name" className="text-sm font-semibold text-foreground">
                        Version name <span className="text-error-text">*</span>
                      </label>
                      <div className="mt-1.5 flex flex-col gap-3 sm:flex-row">
                        <input
                          id="cv-version-name"
                          value={versionName}
                          maxLength={60}
                          disabled={busy}
                          onChange={(e) => {
                            setVersionName(e.target.value);
                            if (nameError) setNameError("");
                          }}
                          placeholder="Software Engineer CV"
                          aria-invalid={!!nameError}
                          aria-describedby="cv-version-help"
                          className={cn(
                            "rq-focus min-h-control-lg flex-1 rounded-lg border bg-surface px-3.5 text-sm text-foreground",
                            nameError ? "border-error" : "border-muted",
                          )}
                        />
                        {!showChecks && (
                          <Button type="submit" size="lg" disabled={!file || limitReached} rightIcon={<ArrowRightIcon />}>
                            Upload CV
                          </Button>
                        )}
                      </div>
                      <p
                        id="cv-version-help"
                        aria-live="polite"
                        className={cn("mt-1 text-xs", nameError ? "text-error-text" : "text-secondary-foreground")}
                      >
                        {nameError || "e.g. the type of role this CV is tailored for"}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="text-xs text-secondary-foreground">Quick names:</span>
                        {QUICK_NAMES.map((n) => (
                          <button
                            key={n}
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              setVersionName(n);
                              setNameError("");
                            }}
                            aria-pressed={versionName === n}
                            className={cn(
                              "rq-focus rounded-full border px-3 py-1 text-xs font-medium motion-safe:transition-colors",
                              versionName === n
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border bg-surface text-secondary-foreground hover:bg-surface-secondary",
                            )}
                          >
                            {n.replace(" CV", "")}
                          </button>
                        ))}
                      </div>
                    </div>

                    <label className="flex w-fit cursor-pointer items-center gap-2.5 text-sm text-foreground">
                      <input
                        type="checkbox"
                        checked={isPrimary}
                        disabled={busy}
                        onChange={(e) => setIsPrimary(e.target.checked)}
                        className="size-4 accent-[#2563EB]"
                      />
                      Make this my primary CV
                      <span className="text-xs text-secondary-foreground">(used by default when you apply)</span>
                    </label>
                  </form>
                )}

                {showChecks && file && (
                  <div className={cn(!saved && "border-t border-border pt-5")}>
                    <UploadChecklist
                      file={file}
                      versionName={versionName.trim()}
                      isPrimary={isPrimary}
                      phase={phase}
                      progress={upload.progress}
                      fileChecked={upload.fileChecked}
                      status={status}
                      error={error}
                      onRetry={limitReached ? undefined : submit}
                    />
                  </div>
                )}

                {saved && (
                  <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-5">
                    <Button variant="outline" onClick={() => router.push("/candidate/cv-management")}>
                      Go to My CVs
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </Card>

        <UploadHelpPanel cvs={cvs} activeError={error?.code} showProblems={!saved} />
      </div>
    </div>
  );
}