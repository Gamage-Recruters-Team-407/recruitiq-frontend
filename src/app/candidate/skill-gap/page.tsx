import { MockSessionProvider } from "@/features/evaluations/hooks/mock-session";
import { CandidateSkillGapDashboard } from "@/features/skill-gap/components/CandidateSkillGapDashboard";

export default function CandidateSkillGapPage() {
  return (
    <MockSessionProvider initialRole="CANDIDATE">
      <CandidateSkillGapDashboard />
    </MockSessionProvider>
  );
}