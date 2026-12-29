import type { Metadata } from "next";
import { MockSessionProvider } from "@/features/evaluations/hooks/mock-session";
import { NewEvaluationClient } from "@/features/evaluations/components/scorecard/NewEvaluationClient";

export const metadata: Metadata = {
  title: "New AI Candidate Evaluation | RecruitIQ",
  description:
    "Select a job requisition, attach a CV snapshot, and configure blind screening before generating an AI scorecard.",
};

export default function NewEvaluationPage() {
  return (
    <MockSessionProvider>
      <NewEvaluationClient />
    </MockSessionProvider>
  );
}
