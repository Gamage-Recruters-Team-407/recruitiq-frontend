"use client";

import { useState } from "react";
import Link from "next/link";
import { Bookmark, Share2 } from "lucide-react";
import { Button } from "@/components/ui";
import { useSavedJobs } from "../hooks/useSavedJobs";
import motion from "./jobMotion.module.css";

export function JobActions({ id, title, closesAt }: { id: string; title: string; closesAt: string }) {
  const { saved, toggleSaved, today } = useSavedJobs();
  const active = saved.includes(id);
  const [message, setMessage] = useState("");

  async function share() {
    const url = window.location.href;
    setMessage("");
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        setMessage("Share request completed.");
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          setMessage("Sharing cancelled.");
          return;
        }
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Job link copied.");
    } catch {
      setMessage("Could not share. Copy the URL from the address bar.");
    }
  }

  return (
    <>
      <Button variant="outline" className="min-h-11 border-border px-3 hover:border-primary/40 hover:bg-primary/5 motion-safe:transition-all motion-safe:duration-fast motion-safe:active:scale-95" aria-label="Share job" onClick={share}>
        <Share2 aria-hidden />
      </Button>
      <Button variant="outline" className={`min-h-11 motion-safe:transition-all motion-safe:duration-fast motion-safe:active:scale-95 ${active ? "border-primary/30 bg-primary/10 text-primary" : "border-border hover:border-primary/40 hover:bg-primary/5"}`} aria-label="Save job" aria-pressed={active}
        disabled={!active && closesAt < today}
        leftIcon={<Bookmark key={String(active)} aria-hidden fill={active ? "currentColor" : "none"} className={`text-primary ${active ? motion.pop : ""}`} />}
        onClick={() => {
          toggleSaved(id);
          setMessage(active ? "Removed from demo bookmarks." : "Added to demo bookmarks.");
        }}>
        {active ? "Saved" : "Save"}
      </Button>
      <div className="order-last basis-full space-y-2 text-xs text-secondary-foreground lg:text-right">
        <div role="status">
          {message && (
            <p key={message} className={`rounded-lg border border-border bg-surface-secondary px-3 py-2 text-left ${motion.enter}`}>
              {message}
            </p>
          )}
        </div>
        <Link className="rq-focus inline-flex rounded-md font-semibold text-primary hover:text-primary-hover hover:underline" href="/candidate/saved-jobs">Saved jobs</Link>
      </div>
    </>
  );
}
