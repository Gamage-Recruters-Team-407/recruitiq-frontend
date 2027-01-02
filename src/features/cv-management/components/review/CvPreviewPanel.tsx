"use client";

import { useEffect, useState } from "react";
import { cvService } from "../../services/cvService";
import type { CvFileType } from "../../types/cv";
import { toCvApiError } from "../../utils/cvErrors";
import { DownloadIcon, ExternalIcon, FileIcon, LoaderIcon } from "../CvIcons";

interface CvPreviewPanelProps {
  cvId: string;
  fileName: string;
  fileType: CvFileType;
  page: number;
  bare?: boolean; // hide the header bar (when the page shows its own actions)
  loadFile?: () => Promise<Blob>; // e.g. a locked copy's file; defaults to the CV's own file
}

// Shows the original CV next to the extracted data (SRS FR-CND-004).
// The file is private, so it is fetched with the login token and shown from a local blob URL.
export function CvPreviewPanel({ cvId, fileName, fileType, page, bare, loadFile }: CvPreviewPanelProps) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let objectUrl: string | null = null;
    let live = true;
    (loadFile ? loadFile() : cvService.getCvFile(cvId))
      .then((blob) => {
        if (!live) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch((err) => live && setError(toCvApiError(err).message));
    return () => {
      live = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    // loadFile is left out on purpose: the panel is remounted (key) when the file changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cvId]);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card">
      <div className={bare ? "hidden" : "flex items-center gap-2 border-b border-border px-4 py-3"}>
        <FileIcon width={16} height={16} className="shrink-0 text-error-text" />
        <p className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground" title={fileName}>
          {fileName}
        </p>
        {url && (
          <>
            {fileType === "PDF" && (
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="rq-focus rounded-full p-1.5 text-secondary-foreground hover:bg-surface-secondary hover:text-primary"
                aria-label="Open CV in a new tab"
                title="Open in a new tab"
              >
                <ExternalIcon width={16} height={16} />
              </a>
            )}
            <a
              href={url}
              download={fileName}
              className="rq-focus rounded-full p-1.5 text-secondary-foreground hover:bg-surface-secondary hover:text-primary"
              aria-label="Download CV"
              title="Download"
            >
              <DownloadIcon width={16} height={16} />
            </a>
          </>
        )}
      </div>

      <div className="min-h-[420px] flex-1 bg-slate-100">
        {error ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
            <p className="text-sm font-semibold text-foreground">We couldn&apos;t load your CV</p>
            <p className="text-xs text-secondary-foreground">{error}</p>
          </div>
        ) : !url ? (
          <div className="flex h-full items-center justify-center gap-2 text-sm text-secondary-foreground">
            <LoaderIcon width={16} height={16} className="motion-safe:animate-spin" /> Loading your CV…
          </div>
        ) : fileType === "PDF" ? (
          // key forces a reload so "#page=N" jumps to the page the field came from
          <iframe key={page} src={`${url}#page=${page}&view=FitH`} title={`Preview of ${fileName}`} className="h-full min-h-[420px] w-full" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
            <span className="flex h-16 w-12 items-center justify-center rounded-lg bg-primary/15 text-xs font-bold text-primary">DOCX</span>
            <p className="text-sm font-semibold text-foreground">Word files can&apos;t be shown here</p>
            <p className="max-w-xs text-xs text-secondary-foreground">Download it to compare with the details on the right.</p>
            <a
              href={url}
              download={fileName}
              className="rq-focus inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-inverse hover:bg-primary-hover"
            >
              <DownloadIcon width={16} height={16} /> Download CV
            </a>
          </div>
        )}
      </div>
    </div>
  );
}