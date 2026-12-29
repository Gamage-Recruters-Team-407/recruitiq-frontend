export type EvaluationApiMode = "mock" | "live";

export function getEvaluationApiMode(): EvaluationApiMode {
  const raw = process.env.NEXT_PUBLIC_EVAL_API_MODE?.trim().toLowerCase();
  return raw === "live" ? "live" : "mock";
}

export function getApiBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, "") ||
    "http://127.0.0.1:5000/api"
  );
}
