import axios, { AxiosError } from "axios";
import {
  AuthSessionData,
  AuthUser,
  GoogleAuthPayload,
  LoginPayload,
  RegisterPayload,
} from "../types";
import { getStoredAccessToken } from "../utils/session";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export function extractApiErrorMessage(err: unknown): string {
  if (err instanceof AxiosError) {
    const data = err.response?.data as
      | { message?: string; error?: string }
      | undefined;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
    if (!err.response) {
      return "Cannot reach RecruitIQ server. Make sure the backend is running on port 5000.";
    }
  }
  if (err instanceof Error) return err.message;
  return "Something went wrong. Please try again.";
}

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthSessionData> {
    const response = await apiClient.post<{ data: AuthSessionData }>(
      "/auth/register",
      payload
    );
    return response.data.data;
  },

  async login(payload: LoginPayload): Promise<AuthSessionData> {
    const response = await apiClient.post<{ data: AuthSessionData }>(
      "/auth/login",
      payload
    );
    return response.data.data;
  },

  async loginWithGoogle(payload: GoogleAuthPayload): Promise<AuthSessionData> {
    const response = await apiClient.post<{ data: AuthSessionData }>(
      "/auth/google",
      payload
    );
    return response.data.data;
  },

  async logout(): Promise<void> {
    const token = getStoredAccessToken();
    await apiClient.post(
      "/auth/logout",
      {},
      token
        ? { headers: { Authorization: `Bearer ${token}` } }
        : undefined
    );
  },

  async getMe(): Promise<AuthUser> {
    const token = getStoredAccessToken();
    const response = await apiClient.get<{ data: AuthUser }>("/auth/me", {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data.data;
  },
};
