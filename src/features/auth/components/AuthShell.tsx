"use client";

import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

const subscribeYear = () => () => {};
const getYear = () => String(new Date().getFullYear());
const getServerYear = () => "";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  const year = useSyncExternalStore(subscribeYear, getYear, getServerYear);

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-background text-foreground">
      {/* Left Brand Showcase Panel */}
      <aside className="relative hidden lg:flex lg:col-span-5 flex-col justify-between overflow-hidden bg-midnight-navy p-10 text-inverse">
        {/* Slick Ambient Mesh & Geometric Orbit */}
        <div
          aria-hidden="true"
          className="rq-animate-float-slow pointer-events-none -top-28 -left-24 absolute size-96 rounded-full bg-primary/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="rq-animate-float-reverse pointer-events-none -bottom-28 -right-20 absolute size-96 rounded-full bg-accent/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="rq-animate-pulse-soft pointer-events-none top-1/3 left-1/3 absolute size-64 rounded-full bg-ai/15 blur-3xl"
        />

        {/* Minimal Rotating Orbital Rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <div className="rq-animate-orbit-slow relative size-[440px] rounded-full border border-white/[0.07]">
            <span className="absolute -top-4 left-1/2 -translate-x-1/2 size-8 rounded-full bg-accent shadow-[0_0_24px_rgba(20,184,166,0.85)]" />
          </div>
          <div className="rq-animate-orbit-reverse absolute size-[300px] rounded-full border border-white/[0.08]">
            <span className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 size-7 rounded-full bg-primary shadow-[0_0_22px_rgba(37,99,235,0.9)]" />
          </div>
        </div>

        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            className="rq-focus inline-flex items-center rounded-md text-2xl font-bold tracking-tight"
          >
            <span>Recruit</span>
            <span className="text-accent">IQ</span>
          </Link>
          <Link
            href="/"
            className="rq-focus inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/85 backdrop-blur-sm motion-safe:transition-colors duration-fast hover:bg-white/10"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Home
          </Link>
        </div>

        {/* Centerpiece Copy */}
        <div className="relative z-10 my-auto max-w-sm space-y-5">
          <div
            aria-hidden="true"
            className="rq-animate-fade-up h-1 w-12 rounded-full bg-gradient-to-r from-primary via-accent to-ai"
          />
          <h2
            className="rq-animate-fade-up type-h1 text-inverse leading-tight"
            style={{ animationDelay: "80ms" }}
          >
            Your next opportunity starts here.
          </h2>
          <p
            className="rq-animate-fade-up type-body text-white/70"
            style={{ animationDelay: "160ms" }}
          >
            Connect with top employers, track your applications, and take your
            next career step with confidence.
          </p>
        </div>

        {/* Footer */}
        <p className="relative z-10 text-xs text-white/50">
          © {year || "2026"} RecruitIQ. All rights reserved.
        </p>
      </aside>

      {/* Right Auth Form Panel */}
      <main className="lg:col-span-7 flex flex-col justify-center px-4 py-8 sm:px-8 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile Brand Header */}
          <div className="mb-6 flex items-center justify-between lg:hidden rq-animate-fade-up">
            <Link
              href="/"
              className="rq-focus inline-flex items-center rounded-md text-2xl font-bold tracking-tight text-midnight-navy"
            >
              <span>Recruit</span>
              <span className="text-accent">IQ</span>
            </Link>
            <Link
              href="/"
              className="rq-focus inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-foreground"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back
            </Link>
          </div>

          <div className="rq-animate-scale-in rounded-card border border-border bg-surface p-6 sm:p-8 shadow-card">
            <div className="mb-6 space-y-1.5 rq-animate-fade-up">
              <h1 className="type-h2 text-midnight-navy">{title}</h1>
              <p className="type-body-sm text-muted">{subtitle}</p>
            </div>

            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
