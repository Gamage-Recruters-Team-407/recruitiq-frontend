import type { Metadata } from "next";
import { MockSessionProvider } from "@/features/evaluations/hooks/mock-session";
import { GlobalHistoryClient } from "@/features/evaluations/components/history/GlobalHistoryClient";

export const metadata: Metadata = {
  title: "Evaluation History | RecruitIQ",
  description:
    "Immutable AI evaluation runs, human overrides, and compliance audit trail.",
};

export default function GlobalEvaluationHistoryPage() {
  return (
    <MockSessionProvider>
      <GlobalHistoryClient />
    </MockSessionProvider>
  );
}
