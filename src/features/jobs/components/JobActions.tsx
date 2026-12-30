"use client";

import { useState } from "react";
import Link from "next/link";
import { Bookmark, Share2 } from "lucide-react";
import { Button } from "@/components/ui";
import { useSavedJobs } from "../hooks/useSavedJobs";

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
      <Button variant="outline" className="border-border px-3" aria-label="Share job" onClick={share}>
        <Share2 aria-hidden />
      </Button>
      <Button variant="outline" className="border-border" aria-pressed={active}
        disabled={!active && closesAt < today}
        leftIcon={<Bookmark fill={active ? "currentColor" : "none"} className="text-primary" />}
        onClick={() => {
          toggleSaved(id);
          setMessage(active ? "Removed from demo bookmarks." : "Added to demo bookmarks.");
        }}>
        {active ? "Saved" : "Save"}
      </Button>
      <div className="order-last basis-full text-xs text-secondary-foreground lg:text-right">
        <span role="status">{message}</span>{" "}
        <Link className="rq-focus text-primary hover:underline" href="/candidate/saved-jobs">Saved jobs</Link>
      </div>
    </>
  );
}
