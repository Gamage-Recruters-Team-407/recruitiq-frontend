"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { LogOut, UserCheck } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  useToast,
} from "@/components/ui";
import { UnifiedDashboardLayout } from "@/components/layouts/UnifiedDashboardLayout";
import { authService } from "@/features/auth/services/authService";
import { AuthUser, USER_ROLE_LABELS } from "@/features/auth/types";
import { clearAuthSession, getStoredUser } from "@/features/auth/utils/session";

const emptySubscribe = () => () => {};
const getServerSnapshot = (): AuthUser | null => null;

export default function CandidateDashboardPage() {
  const router = useRouter();
  const toast = useToast();
  const user = useSyncExternalStore(
    emptySubscribe,
    getStoredUser,
    getServerSnapshot,
  );
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await authService.logout();
    } catch {
      // Clear local session even if backend token already expired
    } finally {
      clearAuthSession();
      toast({ variant: "information", message: "You have been logged out." });
      router.push("/login");
    }
  };

  return (
    <UnifiedDashboardLayout
      role="candidate"
      className="bg-background p-6 md:p-10"
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="type-h2 text-midnight-navy">Job Seeker Dashboard</h1>
            <p className="type-body-sm text-muted">
              Manage your RecruitIQ profile and applications.
            </p>
          </div>
          <Button
            variant="outline"
            loading={loggingOut}
            leftIcon={<LogOut />}
            onClick={handleLogout}
          >
            Log out
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="size-5 text-accent" aria-hidden="true" />
                {user ? user.name : "Guest Session"}
              </CardTitle>
              {user && (
                <Badge variant="primary">
                  {USER_ROLE_LABELS[user.role] ?? user.role}
                </Badge>
              )}
            </div>
            <CardDescription>
              {user
                ? `Signed in via ${user.authProvider === "GOOGLE" ? "Google" : "Email & Password"}`
                : "Sign in to view your saved account details."}
            </CardDescription>
          </CardHeader>
          {user && (
            <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <span className="text-muted">Email:</span>{" "}
                <span className="font-medium">{user.email}</span>
              </div>
              {user.phone && (
                <div>
                  <span className="text-muted">Phone:</span>{" "}
                  <span className="font-medium">{user.phone}</span>
                </div>
              )}
              {user.gender && (
                <div>
                  <span className="text-muted">Gender:</span>{" "}
                  <span className="font-medium capitalize">
                    {user.gender.toLowerCase()}
                  </span>
                </div>
              )}
              {user.birthday && (
                <div>
                  <span className="text-muted">Birthday:</span>{" "}
                  <span className="font-medium">{user.birthday}</span>
                </div>
              )}
            </CardContent>
          )}
        </Card>
      </div>
    </UnifiedDashboardLayout>
  );
}
