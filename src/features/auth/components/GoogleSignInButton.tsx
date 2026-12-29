"use client";

import { useState } from "react";
import { Button, Input, Modal } from "@/components/ui";
import type { GoogleAuthPayload } from "../types";

interface GoogleSignInButtonProps {
  onGoogleAuth: (payload: GoogleAuthPayload) => Promise<void>;
  disabled?: boolean;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; error?: string }) => void;
          }) => { requestAccessToken: () => void };
        };
      };
    };
  }
}

function loadGoogleScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve();
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Failed to load Google Sign-In")));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Google Sign-In"));
    document.head.appendChild(script);
  });
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function GoogleSignInButton({
  onGoogleAuth,
  disabled,
}: GoogleSignInButtonProps) {
  const [loading, setLoading] = useState(false);
  const [devModalOpen, setDevModalOpen] = useState(false);
  const [devName, setDevName] = useState("Kasun Perera");
  const [devEmail, setDevEmail] = useState("kasun.perera@gmail.com");
  const [devError, setDevError] = useState<string | null>(null);

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  const handleClick = async () => {
    if (!clientId) {
      setDevError(null);
      setDevModalOpen(true);
      return;
    }

    setLoading(true);
    try {
      await loadGoogleScript();
      const tokenClient = window.google?.accounts?.oauth2?.initTokenClient({
        client_id: clientId,
        scope: "openid email profile",
        callback: async (response) => {
          if (response.error || !response.access_token) {
            setLoading(false);
            return;
          }
          try {
            await onGoogleAuth({ accessToken: response.access_token });
          } finally {
            setLoading(false);
          }
        },
      });
      tokenClient?.requestAccessToken();
    } catch {
      setLoading(false);
    }
  };

  const handleDevSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = devName.trim();
    const trimmedEmail = devEmail.trim().toLowerCase();

    if (!trimmedName || !trimmedEmail || !trimmedEmail.includes("@")) {
      setDevError("Please enter a valid Google name and email.");
      return;
    }

    setDevError(null);
    setLoading(true);
    try {
      await onGoogleAuth({
        name: trimmedName,
        email: trimmedEmail,
        googleId: `google-dev-${trimmedEmail}`,
      });
      setDevModalOpen(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="lg"
        fullWidth
        loading={loading}
        disabled={disabled || loading}
        onClick={handleClick}
        leftIcon={<GoogleIcon />}
        className="border-border bg-surface text-foreground hover:bg-surface-secondary motion-safe:transition-transform motion-safe:active:scale-[0.99]"
      >
        Login with Google
      </Button>

      <Modal
        open={devModalOpen}
        onClose={() => !loading && setDevModalOpen(false)}
        title="Continue with Google"
        description="Local development Google Sign-In. First-time sign-in saves your account as a Job Seeker; signing in again restores your saved account."
        size="sm"
      >
        <form onSubmit={handleDevSubmit} className="space-y-4">
          <Input
            label="Google Name"
            value={devName}
            onChange={(e) => setDevName(e.target.value)}
            required
          />
          <Input
            label="Google Email"
            type="email"
            value={devEmail}
            onChange={(e) => setDevEmail(e.target.value)}
            error={devError ?? undefined}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              disabled={loading}
              onClick={() => setDevModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              Continue as Google User
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
