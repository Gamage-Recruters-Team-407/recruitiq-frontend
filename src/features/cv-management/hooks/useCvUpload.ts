"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cvService } from "../services/cvService";
import type { CvDocument, CvErrorCode, CvParsingStatus, UploadCvInput } from "../types/cv";
import { toCvApiError } from "../utils/cvErrors";
import { validateCvFile } from "../utils/fileValidation";

export type UploadPhase = "idle" | "validating" | "uploading" | "processing" | "done" | "error";

export interface UploadError {
  code: CvErrorCode;
  message: string;
}

const POLL_MS = 3000;
const FINAL: CvParsingStatus[] = ["PENDING_REVIEW", "PARTIAL", "VERIFIED", "FAILED"];

export function useCvUpload() {
  const [phase, setPhase] = useState<UploadPhase>("idle");
  const [progress, setProgress] = useState(0);
  const [cv, setCv] = useState<CvDocument | null>(null);
  const [status, setStatus] = useState<CvParsingStatus | null>(null);
  const [error, setError] = useState<UploadError | null>(null);
  const [fileChecked, setFileChecked] = useState(false); // type + size passed
  const [pollTick, setPollTick] = useState(0); // changes after every status check
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const start = useCallback(async (input: UploadCvInput) => {
    setError(null);
    setCv(null);
    setStatus(null);
    setProgress(0);
    setFileChecked(false);

    if (!input.versionName.trim()) {
      setError({ code: "VERSION_NAME_REQUIRED", message: "Give this CV version a name." });
      setPhase("error");
      return;
    }

    try {
      setPhase("validating");
      await validateCvFile(input.file);
      setFileChecked(true);

      setPhase("uploading");
      const saved = await cvService.uploadCv(input, (p) => mounted.current && setProgress(p));
      if (!mounted.current) return;
      setProgress(100);
      setCv(saved);
      setStatus(saved.parsingStatus);
      setPhase(FINAL.includes(saved.parsingStatus) ? "done" : "processing");
    } catch (err) {
      if (!mounted.current) return;
      const e = toCvApiError(err);
      setError({ code: e.code, message: e.message });
      setPhase("error");
    }
  }, []);

  // Ask the backend for the parsing status every 3 seconds until it is final
  useEffect(() => {
    if (phase !== "processing" || !cv) return;
    const timer = setTimeout(async () => {
      try {
        const s = await cvService.getCvStatus(cv.id);
        if (!mounted.current) return;
        setStatus(s.parsingStatus);
        if (FINAL.includes(s.parsingStatus)) setPhase("done");
      } catch {
        // a short network drop should not break the page; try again next time
      }
      if (mounted.current) setPollTick((t) => t + 1);
    }, POLL_MS);
    return () => clearTimeout(timer);
  }, [phase, cv, pollTick]);

  const reset = useCallback(() => {
    setPhase("idle");
    setProgress(0);
    setCv(null);
    setStatus(null);
    setError(null);
    setFileChecked(false);
  }, []);

  return { phase, progress, cv, status, error, fileChecked, start, reset };
}