import { UnifiedDashboardLayout } from "@/components/layouts/UnifiedDashboardLayout";

export default function Page() {
  return (
    <UnifiedDashboardLayout role="super-admin">
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Super Admin Dashboard</h1>
      </div>
    </UnifiedDashboardLayout>
  );
}
