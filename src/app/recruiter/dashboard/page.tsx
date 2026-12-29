import type { Metadata } from "next";
import { MockSessionProvider } from "@/features/evaluations/hooks/mock-session";
import { RankingsDashboardClient } from "@/features/evaluations/components/leaderboard/RankingsDashboardClient";

export const metadata: Metadata = {
  title: "Recruiter Dashboard | RecruitIQ",
  description:
    "HR Manager and Recruiter dashboard for AI candidate ranking and evaluation workflows.",
};

export default function RecruiterDashboardPage() {
  return (
    <MockSessionProvider>
      <main>
        <RankingsDashboardClient />
      </main>
    </MockSessionProvider>
  );
}
