"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, LogIn, Mail } from "lucide-react";
import { Alert, Button, Input, useToast } from "@/components/ui";
import {
  authService,
  extractApiErrorMessage,
} from "../services/authService";
import { GoogleAuthPayload, USER_ROLE_LABELS } from "../types";
import { getDashboardRouteForRole, saveAuthSession } from "../utils/session";
import { LoginFormValues, loginSchema } from "../utils/validation";
import { GoogleSignInButton } from "./GoogleSignInButton";

export function LoginForm() {
  const router = useRouter();
  const toast = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const completeLogin = (
    session: Awaited<ReturnType<typeof authService.login>>,
    welcomePrefix = "Welcome back"
  ) => {
    saveAuthSession(session);
    const roleLabel = USER_ROLE_LABELS[session.user.role] ?? session.user.role;
    toast({
      variant: "success",
      message: `${welcomePrefix}, ${session.user.name} (${roleLabel})!`,
    });
    router.push(getDashboardRouteForRole(session.user.role));
  };

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const session = await authService.login(values);
      completeLogin(session);
    } catch (err) {
      setServerError(extractApiErrorMessage(err));
    }
  };

  const handleGoogleAuth = async (payload: GoogleAuthPayload) => {
    setServerError(null);
    try {
      const session = await authService.loginWithGoogle(payload);
      completeLogin(
        session,
        session.isNewUser
          ? "Account created as Job Seeker! Welcome"
          : "Welcome back"
      );
    } catch (err) {
      setServerError(extractApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      {serverError && (
        <Alert variant="error" className="rq-animate-fade-up">
          {serverError}
        </Alert>
      )}

      <div className="rq-animate-fade-up" style={{ animationDelay: "60ms" }}>
        <GoogleSignInButton
          onGoogleAuth={handleGoogleAuth}
          disabled={isSubmitting}
        />
      </div>

      <div
        className="rq-animate-fade-up relative flex items-center py-1"
        style={{ animationDelay: "110ms" }}
      >
        <div className="grow border-t border-border" />
        <span className="mx-3 shrink-0 text-xs font-medium uppercase tracking-wider text-muted">
          or sign in with email
        </span>
        <div className="grow border-t border-border" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="rq-animate-fade-up" style={{ animationDelay: "160ms" }}>
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            leadingIcon={<Mail />}
            error={errors.email?.message}
            required
            {...register("email")}
          />
        </div>

        <div className="rq-animate-fade-up" style={{ animationDelay: "210ms" }}>
          <Input
            label="Password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            leadingIcon={<Lock />}
            error={errors.password?.message}
            required
            {...register("password")}
          />
        </div>

        <div
          className="rq-animate-fade-up flex items-center justify-end"
          style={{ animationDelay: "250ms" }}
        >
          <Link
            href="/forgot-password"
            className="rq-focus rounded-sm text-sm font-medium text-primary hover:text-primary-hover"
          >
            Forgot password?
          </Link>
        </div>

        <div className="rq-animate-fade-up pt-1" style={{ animationDelay: "290ms" }}>
          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={isSubmitting}
            leftIcon={<LogIn />}
            className="motion-safe:transition-transform motion-safe:active:scale-[0.99]"
          >
            Sign In
          </Button>
        </div>
      </form>

      <p
        className="rq-animate-fade-up text-center text-sm text-muted pt-1"
        style={{ animationDelay: "330ms" }}
      >
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="rq-focus rounded-sm font-semibold text-primary hover:text-primary-hover"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
