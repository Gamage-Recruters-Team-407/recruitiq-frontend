import type { Metadata } from "next";
import { AuthShell } from "@/features/auth/components/AuthShell";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: "Sign In | RecruitIQ",
  description: "Sign in to your RecruitIQ account or continue with Google.",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your RecruitIQ account to continue."
    >
      <LoginForm />
    </AuthShell>
  );
}
