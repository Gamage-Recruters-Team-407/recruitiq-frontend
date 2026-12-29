import type { Metadata } from "next";
import { MockSessionProvider } from "@/features/evaluations/hooks/mock-session";
import { RankingsDashboardClient } from "@/features/evaluations/components/leaderboard/RankingsDashboardClient";

export const metadata: Metadata = {
  title: "Candidate Rankings | RecruitIQ",
  description:
    "Select a job requisition to review AI-ranked candidates, confidence indicators, and evidence-backed evaluations.",
};

export default function RecruiterRankingsPage() {
  return (
    <MockSessionProvider>
      <main>
        <RankingsDashboardClient />
      </main>
    </MockSessionProvider>
  );
}
