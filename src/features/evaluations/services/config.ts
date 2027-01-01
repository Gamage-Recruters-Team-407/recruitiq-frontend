export type EvaluationApiMode = "mock" | "live";

export function getEvaluationApiMode(): EvaluationApiMode {
  const raw = process.env.NEXT_PUBLIC_EVAL_API_MODE?.trim().toLowerCase();
  return raw === "live" ? "live" : "mock";
}

export function getApiBaseUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim();
  return (configured || "http://localhost:5000/api").replace(/\/+$/, "");
}

export function getDefaultTenantId(): string {
  return (
    process.env.NEXT_PUBLIC_DEFAULT_TENANT_ID?.trim() || "tenant-acme-001"
  );
}
