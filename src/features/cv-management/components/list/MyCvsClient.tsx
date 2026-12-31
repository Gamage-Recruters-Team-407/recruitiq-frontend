"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Card } from "@/components/ui";
import { cn } from "@/utils/cn";
import { cvService } from "../../services/cvService";
import type { CvDocument, CvListResult } from "../../types/cv";
import { toCvApiError } from "../../utils/cvErrors";
import { AlertIcon, CheckIcon, LoaderIcon, UploadIcon } from "../CvIcons";
import { CvDetailPanel, type CvAction } from "./CvDetailPanel";
import { Dialog } from "./CvListKit";
import { CvVersionList } from "./CvVersionList";
import { MyCvsHero } from "./MyCvsHero";
import s from "./MyCvs.module.css";

type Notice = { tone: "success" | "error"; text: string } | null;

export function MyCvsClient() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const urlId = params.get("id");

  const [data, setData] = useState<CvListResult | null>(null);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState<{ id: string; action: CvAction } | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameValue, setRenameValue] = useState("");
  const [renameError, setRenameError] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await cvService.listMyCvs());
      setLoadError("");
    } catch (err) {
      setLoadError(toCvApiError(err).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const items = useMemo(() => data?.items ?? [], [data]);
  const archived = useMemo(() => data?.archived ?? [], [data]);
  const all = useMemo(() => [...items, ...archived], [items, archived]);
  const selected: CvDocument | undefined = all.find((c) => c.id === urlId) ?? items[0] ?? archived[0];

  // Keep checking while AI is reading a CV
  const reading = items.some((c) => c.parsingStatus === "QUEUED" || c.parsingStatus === "PROCESSING");
  useEffect(() => {
    if (!reading) return;
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [reading, load]);

  const select = (id: string) => router.replace(`${pathname}?id=${id}`, { scroll: false });

  const run = async (id: string, action: CvAction, fn: () => Promise<unknown>, success: string) => {
    setBusy({ id, action });
    setNotice(null);
    try {
      await fn();
      await load();
      setNotice({ tone: "success", text: success });
      return true;
    } catch (err) {
      setNotice({ tone: "error", text: toCvApiError(err).message });
      return false;
    } finally {
      setBusy(null);
    }
  };

  const download = async (cv: CvDocument) => {
    setBusy({ id: cv.id, action: "download" });
    try {
      const blob = await cvService.downloadCv(cv.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = cv.originalFileName;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setNotice({ tone: "error", text: toCvApiError(err).message });
    } finally {
      setBusy(null);
    }
  };

  const onAction = (action: CvAction) => {
    if (!selected) return;
    const cv = selected;
    switch (action) {
      case "rename":
        setRenameValue(cv.versionName);
        setRenameError("");
        setRenameOpen(true);
        break;
      case "download":
        download(cv);
        break;
      case "review":
        router.push(`/candidate/cv-management/verification?id=${cv.id}`);
        break;
      case "history":
        router.push(`/candidate/cv-management/history?id=${cv.id}`);
        break;
      case "primary":
        run(cv.id, action, () => cvService.setPrimary(cv.id), `"${cv.versionName}" is now your primary CV.`);
        break;
      case "archive":
        run(cv.id, action, () => cvService.archiveCv(cv.id), `"${cv.versionName}" was archived.`);
        break;
      case "restore":
        run(cv.id, action, () => cvService.restoreCv(cv.id), `"${cv.versionName}" is back in your versions.`);
        break;
      case "delete":
        setDeleteOpen(true);
        break;
    }
  };

  const submitRename = async () => {
    if (!selected) return;
    const name = renameValue.trim();
    if (!name) {
      setRenameError("Give this CV version a name.");
      return;
    }
    const ok = await run(selected.id, "rename", () => cvService.renameCv(selected.id, name), "Name updated.");
    if (ok) setRenameOpen(false);
  };

  const confirmDelete = async () => {
    if (!selected) return;
    const name = selected.versionName;
    const ok = await run(selected.id, "delete", () => cvService.deleteCv(selected.id), `"${name}" was deleted.`);
    setDeleteOpen(false);
    if (ok) router.replace(pathname, { scroll: false });
  };

  const limit = data?.limit ?? 5;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <MyCvsHero items={data?.items ?? null} limit={limit} onUpload={() => router.push("/candidate/cv-management/upload")} />

      {notice && (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          className={cn(
            s.swap,
            "flex items-center gap-2 rounded-card border px-4 py-3 text-sm font-medium",
            notice.tone === "success" ? "border-success/20 bg-success/10 text-success-text" : "border-error/20 bg-error/10 text-error-text",
          )}
        >
          {notice.tone === "success" ? <CheckIcon width={16} height={16} /> : <AlertIcon width={16} height={16} />}
          <span className="flex-1">{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} className="rq-focus text-xs font-semibold underline">
            Dismiss
          </button>
        </div>
      )}

      {loadError ? (
        <Card className="p-8 text-center">
          <p className="font-semibold text-foreground">We couldn&apos;t load your CVs</p>
          <p className="mt-1 text-sm text-secondary-foreground">{loadError}</p>
          <Button className="mt-4" onClick={load}>
            Try again
          </Button>
        </Card>
      ) : !data ? (
        <div className="grid gap-6 lg:grid-cols-12" aria-busy="true" aria-label="Loading your CVs">
          <div className="space-y-3 lg:col-span-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-24 rounded-card bg-surface-secondary motion-safe:animate-pulse" />
            ))}
          </div>
          <div className="h-[600px] rounded-card bg-surface-secondary motion-safe:animate-pulse lg:col-span-8" />
          <span className="sr-only">
            <LoaderIcon /> Loading your CVs…
          </span>
        </div>
      ) : all.length === 0 ? (
        <Card className={cn(s.enter, "flex flex-col items-center px-6 py-14 text-center")}>
          <span className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UploadIcon width={28} height={28} />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-foreground">No CVs yet</h2>
          <p className="mt-1 max-w-sm text-sm text-secondary-foreground">Upload your CV and AI will fill in your profile. Your first CV becomes your primary CV.</p>
          <Button className="mt-5" onClick={() => router.push("/candidate/cv-management/upload")}>
            Upload your CV
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-4">
            <CvVersionList
              items={items}
              archived={archived}
              limit={limit}
              selectedId={selected?.id ?? null}
              onSelect={select}
              onRestore={(id) => {
                const cv = all.find((c) => c.id === id);
                if (cv) run(id, "restore", () => cvService.restoreCv(id), `"${cv.versionName}" is back in your versions.`);
              }}
              busyId={busy?.action === "restore" ? busy.id : null}
            />
          </div>
          <div className="min-w-0 lg:col-span-8">{selected && <CvDetailPanel cv={selected} busy={busy?.id === selected.id ? busy.action : null} onAction={onAction} />}</div>
        </div>
      )}

      <Dialog open={renameOpen} title="Rename this version" onClose={() => setRenameOpen(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitRename();
          }}
        >
          <label htmlFor="cv-rename" className="text-sm font-semibold text-foreground">
            Version name
          </label>
          <input
            id="cv-rename"
            value={renameValue}
            maxLength={60}
            onChange={(e) => {
              setRenameValue(e.target.value);
              setRenameError("");
            }}
            aria-invalid={!!renameError}
            aria-describedby="cv-rename-help"
            className={cn("rq-focus mt-1.5 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-foreground", renameError ? "border-error" : "border-muted")}
          />
          <p id="cv-rename-help" aria-live="polite" className={cn("mt-1 text-xs", renameError ? "text-error-text" : "text-secondary-foreground")}>
            {renameError || "e.g. the type of role this CV is tailored for"}
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setRenameOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={busy?.action === "rename"}>
              Save name
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog open={deleteOpen} title="Delete this version?" onClose={() => setDeleteOpen(false)}>
        <p className="text-sm text-secondary-foreground">
          &quot;{selected?.versionName}&quot; and the details AI found in it will be removed from your CVs. This can&apos;t be undone. If you might need it
          later, archive it instead.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleteOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={busy?.action === "delete"} onClick={confirmDelete}>
            Delete version
          </Button>
        </div>
      </Dialog>
    </div>
  );
}