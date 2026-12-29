import type { Metadata } from "next";
import { AuthShell } from "@/features/auth/components/AuthShell";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account | RecruitIQ",
  description: "Register as a Job Seeker on RecruitIQ.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Sign up to explore opportunities and apply."
    >
      <RegisterForm />
    </AuthShell>
  );
}
