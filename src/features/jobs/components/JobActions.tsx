"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useApplications } from "../hooks/useApplications";
import Link from "next/link";
import { ArrowRight, Bookmark, Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui";
import { useSavedJobs } from "../hooks/useSavedJobs";
import motion from "./jobMotion.module.css";

type ActionProps = { id: string; title: string; closesAt: string };

export function JobBookmarkButton({ id, title, closesAt, compact = false, onChange }: ActionProps & {
  compact?: boolean;
  onChange?: (message: string) => void;
}) {
  const { saved, toggleSaved, today } = useSavedJobs();
  const active = saved.includes(id);
  const [pulse, setPulse] = useState(0);

  return (
    <span className="relative inline-flex shrink-0">
      <Button variant="outline" size={compact ? "sm" : undefined}
        className={`min-h-11 min-w-11 motion-safe:transition-colors motion-safe:duration-fast motion-safe:active:scale-95 ${active ? "border-primary/30 bg-primary/10 text-primary" : "border-border hover:border-primary/40 hover:bg-primary/5"}`}
        disabled={!active && closesAt < today}
        aria-label={`Save ${title}`} aria-pressed={active}
        onClick={() => {
          toggleSaved(id);
          if (!active) setPulse((previous) => previous + 1);
          onChange?.(active ? "Removed from demo bookmarks." : "Added to demo bookmarks.");
        }}>
        <Bookmark key={pulse} aria-hidden fill={active ? "currentColor" : "none"} className={`size-4 shrink-0 text-primary ${active && pulse > 0 ? motion.pop : ""}`} />
        {!compact && <span className="ml-1.5">{active ? "Saved" : "Save"}</span>}
      </Button>
      {active && pulse > 0 && <span key={pulse} aria-hidden="true" className={motion.ripple} />}
    </span>
  );
}

export function JobApplyButton({ id, closesAt, application, compact = false }: {
  id: string;
  closesAt: string;
  application?: string;
  compact?: boolean;
}) {
  const { today } = useSavedJobs();
  const closed = Boolean(today && closesAt < today);
  const router = useRouter();
  const { ready, byJob } = useApplications();
  const applied = application || byJob.has(id);
  const label = applied ? "View application" : closed ? "Closed" : "Apply now";
  return (
    <Button disabled={!ready || !today || (closed && !applied)}
      onClick={() => router.push(`/candidate/apply/${id}${applied ? "/confirmation" : ""}`)}
      aria-describedby="apply-info" size={compact ? "sm" : undefined}
      className={`group min-h-11 gap-2 rounded-lg ${compact ? "shrink-0 px-3" : "grow px-5"} disabled:border disabled:border-border disabled:bg-surface-secondary disabled:text-secondary-foreground disabled:opacity-100 ${motion.ctaSheen}`}>
      {label}
      {!closed && <ArrowRight aria-hidden size={15} className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />}
    </Button>
  );
}

export function JobActions({ id, title, closesAt }: ActionProps) {
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function share() {
    const url = window.location.href;
    if (timer.current) clearTimeout(timer.current);
    setCopied(false);
    setMessage("");
    setSharing(true);

    try {
      // Copy by default; retain native sharing as fallback.
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(url);
      if (!mounted.current) return;
      setCopied(true);
      setMessage("Job link copied.");
      timer.current = setTimeout(() => { if (mounted.current) setCopied(false); }, 2200);
    } catch {
      if (!mounted.current) return;
      if (navigator.share) {
        try {
          await navigator.share({ title, url });
          if (mounted.current) setMessage("Share request completed.");
        } catch (error) {
          if (mounted.current) setMessage(error instanceof Error && error.name === "AbortError" ? "Sharing cancelled." : "Could not share. Copy the URL from the address bar.");
        }
      } else {
        setMessage("Could not copy. Copy the URL from the address bar.");
      }
    } finally {
      if (mounted.current) setSharing(false);
    }
  }

  return (
    <>
      <Button variant="outline" disabled={sharing} className="min-h-11 border-border px-3 hover:border-primary/40 hover:bg-primary/5 motion-safe:transition-colors motion-safe:active:scale-95" aria-label="Share job" onClick={share}>
        {copied ? <Check key="copied" aria-hidden className={`text-success-text ${motion.pop}`} /> : <Share2 key="share" aria-hidden />}
      </Button>
      <JobBookmarkButton id={id} title={title} closesAt={closesAt} onChange={setMessage} />
      <div className="order-last basis-full space-y-2 text-xs text-secondary-foreground lg:text-right">
        <div role="status">
          {message && <p key={message} className={`rounded-lg border border-border bg-surface-secondary px-3 py-2 text-left ${motion.enter}`}>{message}</p>}
        </div>
        <Link className="rq-focus inline-flex rounded-md font-semibold text-primary hover:text-primary-hover hover:underline" href="/candidate/saved-jobs">Saved jobs</Link>
      </div>
    </>
  );
}
