import { MockSessionProvider } from "@/features/evaluations/hooks/mock-session";
import { RecruiterSkillGapAssessment } from "@/features/skill-gap/components/RecruiterSkillGapAssessment";

export default function RecruiterSkillGapPage() {
  return (
    <MockSessionProvider initialRole="RECRUITER">
      <RecruiterSkillGapAssessment />
    </MockSessionProvider>
  );
}