"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { getStoredUser } from "@/features/auth/utils/session";
import type { AuthUser } from "@/features/auth/types";
import styles from "./candidate-interactions.module.css";

type Props = {
  children: ReactNode;
  user?: AuthUser | null;
  loading?: boolean;
};

export function CandidateLayout({ children, user, loading }: Props) {
  const [sessionUser, setSessionUser] =
    useState<AuthUser | null>(null);

  const [sessionLoading, setSessionLoading] =
    useState(true);

  useEffect(() => {
    if (user !== undefined) return;

    let active = true;

    Promise.resolve().then(() => {
      if (!active) return;

      try {
        setSessionUser(getStoredUser());
      } catch {
        setSessionUser(null);
      } finally {
        setSessionLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [user]);

  const account = user === undefined ? sessionUser : user;

  const busy =
    user === undefined ? sessionLoading : Boolean(loading);

  return (
    <div
      className={`mx-auto w-full max-w-7xl px-4 py-4 md:px-8 ${styles.content}`}
    >
      {busy ? (
        <p role="status">Loading...</p>
      ) : !account ||
        account.role !== "JOB_SEEKER" ||
        !account.isActive ? (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="mb-3 font-medium">
            Please sign in as a candidate.
          </p>

          <Link
            href="/login"
            className="text-sm font-semibold text-blue-700"
          >
            Sign in
          </Link>
        </div>
      ) : (
        children
      )}
    </div>
  );
}