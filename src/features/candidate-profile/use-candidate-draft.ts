"use client";

import { useEffect, useState } from "react";
import type { AuthUser } from "@/features/auth/types";
import { getStoredUser } from "@/features/auth/utils/session";

export function draftKey(section: string, userId: string) {
  return "dev07-" + section + "-" + userId;
}

export function useCandidateDraft<T>(section: string, initialValue: T, isValid: (value: unknown) => value is T) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [data, setData] = useState<T>(initialValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [currentMonth, setCurrentMonth] = useState("");

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const account = getStoredUser();
        setUser(account);
        setCurrentMonth(new Date().toISOString().slice(0, 7));
        if (account?.role === "JOB_SEEKER" && account.isActive) {
          const stored = sessionStorage.getItem(draftKey(section, account.id));
          if (stored) {
            const value: unknown = JSON.parse(stored);
            if (!isValid(value)) throw new Error("Saved draft is invalid.");
            setData(value);
          }
        }
      } catch {
        setError("Unable to load saved information.");
      } finally {
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, [section, isValid]);

  function save(nextValue: T, successMessage: string) {
    if (!user || user.role !== "JOB_SEEKER" || !user.isActive || getStoredUser()?.id !== user.id) {
      setError("Please sign in as the correct candidate.");
      return false;
    }
    try {
      sessionStorage.setItem(draftKey(section, user.id), JSON.stringify(nextValue));
      setData(nextValue);
      setError("");
      setMessage(successMessage);
      return true;
    } catch {
      setError("Unable to save your changes in this browser tab.");
      return false;
    }
  }

  return { user, data, loading, error, message, currentMonth, save, setError, setMessage };
}
