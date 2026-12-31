"use client";

import { useRef, useState, type DragEvent } from "react";
import { cn } from "@/utils/cn";
import { CV_ACCEPT, MAX_CV_SIZE_MB, formatFileSize } from "../utils/fileValidation";
import { UploadIcon } from "./CvIcons";

interface CvDropzoneProps {
  file: File | null;
  onSelect: (file: File) => void;
    disabled?: boolean;
  className?: string;
}


function fileExt(name: string) {
  return (name.split(".").pop() || "FILE").slice(0, 4).toUpperCase();
}

export function CvDropzone({ file, onSelect, disabled, className }: CvDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const openPicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) onSelect(dropped);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        "flex min-h-48 flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-7 text-center motion-safe:transition-all",
        dragging ? "scale-[1.01] border-primary bg-primary/10" : "border-primary/30 bg-primary/5",
        disabled && "cursor-not-allowed opacity-60",
        className,
      )}
      
    >
      <input
        ref={inputRef}
        type="file"
        accept={CV_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const picked = e.target.files?.[0];
          if (picked) onSelect(picked);
          e.target.value = ""; // allow picking the same file again
        }}
      />

      {file ? (
        <>
          <span
            className={cn(
              "flex h-16 w-12 items-center justify-center rounded-lg text-xs font-bold",
              fileExt(file.name) === "DOCX" ? "bg-primary/15 text-primary" : "bg-error/10 text-error-text",
            )}
            aria-hidden
          >
            {fileExt(file.name)}
          </span>
          <p className="mt-3 max-w-full break-all font-semibold text-foreground">{file.name}</p>
          <p className="type-helper mt-0.5">{formatFileSize(file.size)}</p>
          <button
            type="button"
            onClick={openPicker}
            disabled={disabled}
            className="rq-focus mt-2 text-sm font-semibold text-primary underline underline-offset-4 disabled:cursor-not-allowed"
          >
            Choose a different file
          </button>
        </>
      ) : (
        <>
          {/* PDF + DOCX cards with the upload button on top */}
          <span className="relative block h-16 w-40" aria-hidden>
            <span className="absolute left-1 top-2 flex h-14 w-12 -rotate-12 items-end justify-center pb-2 rounded-lg bg-error/10 text-[10px] font-bold text-error-text">
              PDF
            </span>
            <span className="absolute right-1 top-2 flex h-14 w-12 rotate-12 items-end justify-center pb-2 rounded-lg bg-primary/15 text-[10px] font-bold text-primary">
              DOCX
            </span>
            <span className="absolute left-1/2 top-0 flex size-11 -translate-x-1/2 items-center justify-center rounded-full bg-primary text-inverse ring-4 ring-white">
              <UploadIcon width={20} height={20} />
            </span>
          </span>
          <p className="mt-4 text-base font-semibold text-foreground">Drop your CV here</p>
          <p className="mt-1 text-sm text-secondary-foreground">
            or{" "}
            <button
              type="button"
              onClick={openPicker}
              disabled={disabled}
              className="rq-focus font-semibold text-primary underline underline-offset-4 disabled:cursor-not-allowed"
            >
              browse your files
            </button>{" "}
            · PDF or DOCX up to {MAX_CV_SIZE_MB} MB
          </p>
        </>
      )}
    </div>
  );
}