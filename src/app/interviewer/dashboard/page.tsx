import { UnifiedDashboardLayout } from "@/components/layouts/UnifiedDashboardLayout";

export default function Page() {
  return (
    <UnifiedDashboardLayout role="interviewer">
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Interviewer Dashboard</h1>
      </div>
    </UnifiedDashboardLayout>
  );
}
