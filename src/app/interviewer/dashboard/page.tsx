import Link from "next/link";
import { UnifiedDashboardLayout } from "@/components/layouts/UnifiedDashboardLayout";

const QUICK_LINKS = [
  {
    href: "/interviewer/interviews/int-dev21-001",
    title: "Active Interview Workspace",
    desc: "Generate AI questions, verify skill gaps, and submit a locked scorecard.",
    cta: "Open Assessment →",
  },
  {
    href: "/interviewer/scorecards",
    title: "My Scorecards",
    desc: "Resume draft assessments or review permanently locked submissions.",
    cta: "View Scorecards →",
  },
  {
    href: "/interviewer/questions",
    title: "AI Questions Library",
    desc: "Browse generated, fallback, and edited interview questions.",
    cta: "Open Library →",
  },
  {
    href: "/interviewer/feedback",
    title: "Consolidated Panel Feedback",
    desc: "Inspect aggregated ratings after submitting your own scorecard.",
    cta: "View Feedback →",
  },
];

export default function Page() {
  return (
    <UnifiedDashboardLayout role="interviewer">
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="border-b pb-4">
          <h1 className="text-2xl font-bold text-slate-900">Interviewer Dashboard</h1>
          <p className="text-sm text-slate-600 mt-1">
            Quick access to structured interview assessments, AI questions, and panel feedback.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group p-5 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-blue-500 transition flex flex-col justify-between gap-4"
            >
              <div>
                <h2 className="text-base font-bold text-slate-900 group-hover:text-blue-600">
                  {item.title}
                </h2>
                <p className="text-sm text-slate-600 mt-1">{item.desc}</p>
              </div>
              <span className="text-xs font-semibold text-blue-600">{item.cta}</span>
            </Link>
          ))}
        </div>
      </div>
    </UnifiedDashboardLayout>
  );
}