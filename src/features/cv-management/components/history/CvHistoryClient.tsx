"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button, Card } from "@/components/ui";
import { cvService } from "../../services/cvService";
import type { CvDocument } from "../../types/cv";
import type { CvHistory } from "../../types/cvHistory";
import { toCvApiError } from "../../utils/cvErrors";
import { InfoIcon } from "../CvIcons";
import { ChangedNotice, CurrentVersionCard, HistoryHero, HistoryTimeline, NoCopiesGuide, SnapshotCard, VersionSwitcher } from "./HistoryParts";
import { SnapshotPanel } from "./SnapshotPanel";

export function CvHistoryClient() {
  const router = useRouter();
  const pathname = usePathname();
  const id = useSearchParams().get("id");

  const [history, setHistory] = useState<CvHistory | null>(null);
  const [versions, setVersions] = useState<CvDocument[]>([]);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [openSnap, setOpenSnap] = useState<string | null>(null);
  const closeSnap = useCallback(() => setOpenSnap(null), []);

  // The switcher lists every version; failing to load it doesn't block the page
  useEffect(() => {
    cvService
      .listMyCvs()
      .then((r) => setVersions([...r.items, ...(r.archived ?? [])]))
      .catch(() => setVersions([]));
  }, []);

  useEffect(() => {
    if (!id) return;
    let live = true;
    setHistory(null);
    setError("");
    cvService
      .getCvHistory(id)
      .then((h) => live && setHistory(h))
      .catch((err) => live && setError(toCvApiError(err).message));
    return () => {
      live = false;
    };
  }, [id, retry]);

  if (!id) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Card className="p-8 text-center">
          <p className="font-semibold text-foreground">Choose a CV to see its history</p>
          <p className="mt-1 text-sm text-secondary-foreground">Open My CVs and pick a version.</p>
          <Button className="mt-4" onClick={() => router.push("/candidate/cv-management")}>
            Go to My CVs
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <HistoryHero history={history} />
      <VersionSwitcher versions={versions} currentId={id} onSelect={(v) => router.replace(`${pathname}?id=${v}`, { scroll: false })} />

      {error ? (
        <Card className="p-8 text-center">
          <p className="font-semibold text-foreground">We couldn&apos;t load this CV&apos;s history</p>
          <p className="mt-1 text-sm text-secondary-foreground">{error}</p>
          <div className="mt-4 flex justify-center gap-2">
            <Button variant="outline" onClick={() => router.push("/candidate/cv-management")}>
              Back to My CVs
            </Button>
            <Button onClick={() => setRetry((n) => n + 1)}>Try again</Button>
          </div>
        </Card>
      ) : !history ? (
        <div className="grid gap-6 lg:grid-cols-12" aria-busy="true" aria-label="Loading history">
          <div className="h-96 rounded-card bg-surface-secondary motion-safe:animate-pulse lg:col-span-5" />
          <div className="space-y-3 lg:col-span-7">
            <div className="h-20 rounded-card bg-surface-secondary motion-safe:animate-pulse" />
            <div className="h-40 rounded-card bg-surface-secondary motion-safe:animate-pulse" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
            <HistoryTimeline events={history.events} />
            <div className="flex gap-2.5 rounded-card border border-primary/20 bg-primary/5 p-4 text-sm text-foreground">
              <InfoIcon width={16} height={16} className="mt-0.5 shrink-0 text-primary" />
              <p>
                A locked copy can&apos;t be changed, so employers and AI matching always use the CV you actually sent. A version with locked copies
                can be archived but not deleted.{" "}
                <Link href={`/candidate/cv-management?id=${history.cv.id}`} className="font-semibold text-primary underline underline-offset-2">
                  Manage this version
                </Link>
              </p>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
            <CurrentVersionCard cv={history.cv} verifiedAt={history.events.find((e) => e.type === "VERIFIED")?.at ?? null} />

            <section aria-labelledby="copies-title" className="flex flex-1 flex-col gap-3">
              <div>
                <h2 id="copies-title" className="text-base font-semibold text-foreground">
                  Locked copies sent with applications
                </h2>
                <p className="text-xs text-secondary-foreground">Each application keeps the CV exactly as it was when you applied.</p>
              </div>

              {history.changedSinceLastSnapshot && history.snapshots.length > 0 && <ChangedNotice />}

              {history.snapshots.length ? (
                <ul className="space-y-3">
                  {history.snapshots.map((snap, i) => (
                    <SnapshotCard key={snap.id} snap={snap} index={i} onView={setOpenSnap} />
                  ))}
                </ul>
              ) : (
                <NoCopiesGuide cv={history.cv} />
              )}
            </section>
          </div>
        </div>
      )}
      <SnapshotPanel snapshotId={openSnap} onClose={closeSnap} />
    </div>
  );
}