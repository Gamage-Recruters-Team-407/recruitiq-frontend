import type { Metadata } from "next";
import { MockSessionProvider } from "@/features/evaluations/hooks/mock-session";
import { BlindScreeningClient } from "@/features/evaluations/components/blind/BlindScreeningClient";

export const metadata: Metadata = {
  title: "Blind Screening Mode | RecruitIQ",
  description:
    "Identity-masked candidate evaluation queue enforcing blind-screening policy.",
};

export default function BlindScreeningPage() {
  return (
    <MockSessionProvider>
      <BlindScreeningClient />
    </MockSessionProvider>
  );
}
