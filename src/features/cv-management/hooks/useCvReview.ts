"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { cvService } from "../services/cvService";
import type { CvReview, ParsedProfile } from "../types/cvReview";
import { toCvApiError } from "../utils/cvErrors";
import { findIssues } from "../utils/reviewIssues";

type LoadState = "loading" | "ready" | "error";

export function useCvReview(cvId: string | null) {
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadError, setLoadError] = useState("");
  const [review, setReview] = useState<CvReview | null>(null);
  const [profile, setProfile] = useState<ParsedProfile | null>(null);
  const [reviewed, setReviewed] = useState<Set<string>>(new Set());
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState<"draft" | "verify" | null>(null);
  const [actionError, setActionError] = useState("");

  const load = useCallback(async () => {
    if (!cvId) {
      setLoadError("No CV was selected. Open a CV from My CVs to review it.");
      setLoadState("error");
      return;
    }
    setLoadState("loading");
    try {
      const r = await cvService.getCvReview(cvId);
      setReview(r);
      setProfile(r.profile);
      setReviewed(new Set(r.reviewedFields));
      setDirty(false);
      setLoadState("ready");
    } catch (err) {
      setLoadError(toCvApiError(err).message);
      setLoadState("error");
    }
  }, [cvId]);

  useEffect(() => {
    load();
  }, [load]);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const onLeave = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  /** Change the profile. Pass the keys of the fields that changed so they count as checked. */
  const update = useCallback((fn: (p: ParsedProfile) => ParsedProfile, touchedKeys: string[] = []) => {
    setProfile((p) => (p ? fn(p) : p));
    if (touchedKeys.length) setReviewed((r) => new Set([...r, ...touchedKeys]));
    setDirty(true);
    setActionError("");
  }, []);

  /** "Looks right" — the user checked the field and it is correct as it is. */
  const markReviewed = useCallback((key: string) => {
    setReviewed((r) => new Set([...r, key]));
    setDirty(true);
  }, []);

  const threshold = review?.lowConfidenceThreshold ?? 0.7;
  const issues = useMemo(() => (profile ? findIssues(profile, reviewed, threshold) : []), [profile, reviewed, threshold]);

  const save = useCallback(
    async (mode: "draft" | "verify") => {
      if (!cvId || !profile) return false;
      if (mode === "verify" && issues.length > 0) {
        setActionError(`${issues.length} ${issues.length === 1 ? "thing still needs" : "things still need"} your check before you can verify.`);
        return false;
      }
      setSaving(mode);
      setActionError("");
      try {
        const input = { profile, reviewedFields: [...reviewed] };
        const r = mode === "verify" ? await cvService.verifyCv(cvId, input) : await cvService.saveDraft(cvId, input);
        setReview(r);
        setDirty(false);
        return true;
      } catch (err) {
        setActionError(toCvApiError(err).message);
        return false;
      } finally {
        setSaving(null);
      }
    },
    [cvId, profile, reviewed, issues.length],
  );

  return { loadState, loadError, review, profile, reviewed, issues, threshold, dirty, saving, actionError, update, markReviewed, save, reload: load };
}