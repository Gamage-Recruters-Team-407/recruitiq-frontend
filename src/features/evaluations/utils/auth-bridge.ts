import type { AuthSessionData, AuthUser } from "../../auth/types";
import {
  clearAuthSession,
  getStoredAccessToken,
  getStoredUser,
  saveAuthSession,
} from "../../auth/utils/session";
import { getApiBaseUrl } from "../services/config";

const AUTH_CHANGE_EVENT = "recruitiq:dev16-auth-change";

export interface StoredAuthSnapshot {
  user: AuthUser | null;
  token: string | null;
}

const SERVER_SNAPSHOT: StoredAuthSnapshot = {
  user: null,
  token: null,
};

let cachedRawToken: string | null = null;
let cachedRawUserJson: string | null = null;
let cachedSnapshot: StoredAuthSnapshot = SERVER_SNAPSHOT;
let inFlightRefresh: Promise<AuthSessionData | null> | null = null;

function notifyAuthChange(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function subscribeEvaluationAuth(
  onStoreChange: () => void,
): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (event: StorageEvent) => {
    if (
      event.key === null ||
      event.key === "recruitiq_access_token" ||
      event.key === "recruitiq_user"
    ) {
      onStoreChange();
    }
  };
  window.addEventListener(AUTH_CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(AUTH_CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", handleStorage);
  };
}

export function getEvaluationAuthSnapshot(): StoredAuthSnapshot {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  const rawToken = getStoredAccessToken();
  const rawUserJson = window.localStorage.getItem("recruitiq_user");
  if (rawToken === cachedRawToken && rawUserJson === cachedRawUserJson) {
    return cachedSnapshot;
  }
  const parsedUser = getStoredUser();
  cachedRawToken = rawToken;
  cachedRawUserJson = rawUserJson;
  cachedSnapshot = { user: parsedUser, token: rawToken };
  return cachedSnapshot;
}

export function getServerEvaluationAuthSnapshot(): StoredAuthSnapshot {
  return SERVER_SNAPSHOT;
}

export function persistEvaluationAuthSession(session: AuthSessionData): void {
  saveAuthSession(session);
  notifyAuthChange();
}

export function clearEvaluationAuthSession(): void {
  clearAuthSession();
  notifyAuthChange();
}

/**
 * Calls DEV-04's `POST /api/auth/refresh` endpoint using the httpOnly
 * `recruitiq_refresh_token` cookie without modifying `src/features/auth/*`.
 */
export async function refreshEvaluationAuthSession(): Promise<AuthSessionData | null> {
  if (typeof window === "undefined") return null;
  if (inFlightRefresh) return inFlightRefresh;

  inFlightRefresh = (async () => {
    try {
      const response = await fetch(`${getApiBaseUrl()}/auth/refresh`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({}),
      });
      if (!response.ok) return null;
      const payload = (await response.json()) as { data?: AuthSessionData };
      if (!payload?.data?.accessToken || !payload?.data?.user) {
        return null;
      }
      persistEvaluationAuthSession(payload.data);
      return payload.data;
    } catch {
      return null;
    } finally {
      inFlightRefresh = null;
    }
  })();

  return inFlightRefresh;
}
