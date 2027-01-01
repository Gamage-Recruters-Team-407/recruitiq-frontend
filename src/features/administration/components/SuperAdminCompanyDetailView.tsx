"use client";

// DEV-05 | Screens 07 & 08 — Company Verification/Approval & Suspension/Deactivation Page
// Content-only (wrapped in DEV-03's UnifiedDashboardLayout). 100% live backend APIs.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  CheckCircle2,
  Globe,
  MapPin,
  Power,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  ErrorState,
  Skeleton,
  Textarea,
  useToast,
} from "@/components/ui";
import { resolveBrandingAssetUrl } from "@/features/companies/services/companiesApi";
import type { AccountStatus, CompanyDetails } from "@/features/companies/types";
import {
  administrationApi,
  extractAdminApiError,
} from "../services/administrationApi";

type DialogAction =
  | { type: "APPROVE" }
  | { type: "REJECT" }
  | { type: "STATUS"; targetStatus: AccountStatus };

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  return iso.split("T")[0] || iso;
}

export function SuperAdminCompanyDetailView({
  companyId,
}: {
  companyId: string;
}) {
  const toast = useToast();
  const [company, setCompany] = useState<CompanyDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dialogAction, setDialogAction] = useState<DialogAction | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadCompany = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await administrationApi.getCompanyById(companyId);
      setCompany(data);
    } catch (err) {
      const { message } = extractAdminApiError(err);
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    void loadCompany();
  }, [loadCompany]);

  function openDialog(action: DialogAction) {
    setReason("");
    setReasonError(null);
    setDialogAction(action);
  }

  function closeDialog() {
    if (submitting) return;
    setDialogAction(null);
    setReason("");
    setReasonError(null);
  }

  const requiresReason =
    dialogAction?.type === "REJECT" ||
    (dialogAction?.type === "STATUS" && dialogAction.targetStatus !== "ACTIVE");

  async function handleConfirmAction() {
    if (!dialogAction || !company) return;

    const trimmedReason = reason.trim();
    if (requiresReason && trimmedReason.length < 5) {
      setReasonError("Please provide a clear reason (at least 5 characters).");
      return;
    }

    setReasonError(null);
    setSubmitting(true);

    try {
      let updated: CompanyDetails;
      let successMsg: string;

      if (dialogAction.type === "APPROVE") {
        updated = await administrationApi.verifyCompany(company.id, {
          verificationStatus: "APPROVED",
        });
        successMsg = "Company verified and approved!";
      } else if (dialogAction.type === "REJECT") {
        updated = await administrationApi.verifyCompany(company.id, {
          verificationStatus: "REJECTED",
          rejectionReason: trimmedReason,
        });
        successMsg = "Company verification rejected.";
      } else {
        updated = await administrationApi.updateCompanyStatus(company.id, {
          accountStatus: dialogAction.targetStatus,
          ...(dialogAction.targetStatus !== "ACTIVE"
            ? { statusReason: trimmedReason }
            : {}),
        });
        successMsg = `Company account status updated to ${dialogAction.targetStatus}.`;
      }

      setCompany(updated);
      setDialogAction(null);
      setReason("");
      toast({ variant: "success", message: successMsg });
    } catch (err) {
      const { message } = extractAdminApiError(err);
      toast({ variant: "error", message });
    } finally {
      setSubmitting(false);
    }
  }

  const logoUrl = resolveBrandingAssetUrl(company?.profile.logoUrl);
  const bannerUrl = resolveBrandingAssetUrl(company?.profile.bannerUrl);
  const accentColor = company?.profile.brandColor || "#2563EB";

  const dialogConfig = (() => {
    if (!dialogAction || !company) return null;
    if (dialogAction.type === "APPROVE") {
      return {
        title: "Approve Company Verification",
        description: `Approve "${company.legalName}"? Once approved, this tenant can publish live job requisitions and display its public company profile.`,
        confirmLabel: "Approve Company",
        danger: false,
      };
    }
    if (dialogAction.type === "REJECT") {
      return {
        title: "Reject Company Verification",
        description: `Reject "${company.legalName}"? The rejection reason below will be visible to the Company Admin on their verification status page.`,
        confirmLabel: "Reject Company",
        danger: true,
      };
    }
    if (dialogAction.targetStatus === "SUSPENDED") {
      return {
        title: "Suspend Company Account",
        description: `Suspending "${company.legalName}" immediately blocks profile updates, job publishing, and hides its public profile.`,
        confirmLabel: "Suspend Company",
        danger: true,
      };
    }
    if (dialogAction.targetStatus === "DEACTIVATED") {
      return {
        title: "Deactivate Company Account",
        description: `Deactivating "${company.legalName}" disables corporate tenant access across RecruitIQ. You must provide an audit reason.`,
        confirmLabel: "Deactivate Company",
        danger: true,
      };
    }
    return {
      title: "Reactivate Company Account",
      description: `Restore "${company.legalName}" back to ACTIVE standing?`,
      confirmLabel: "Reactivate Company",
      danger: false,
    };
  })();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/super-admin/companies">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Back to Companies
          </Button>
        </Link>

        <Button
          variant="outline"
          size="sm"
          leftIcon={<RefreshCw className="h-4 w-4" />}
          onClick={() => void loadCompany()}
          loading={loading}
        >
          Refresh
        </Button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="space-y-4">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <Card>
          <ErrorState
            title="Could not load company details"
            description={error}
            action={
              <Button
                variant="primary"
                size="sm"
                onClick={() => void loadCompany()}
              >
                Try Again
              </Button>
            }
          />
        </Card>
      )}

      {/* Live Company Detail Content */}
      {!loading && !error && company && (
        <>
          {/* Hero Header Card */}
          <Card className="overflow-hidden">
            <div
              className="h-28 w-full overflow-hidden"
              style={
                !bannerUrl
                  ? {
                      background: `linear-gradient(135deg, #0F172A 0%, ${accentColor} 100%)`,
                    }
                  : undefined
              }
            >
              {bannerUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={bannerUrl}
                  alt={`${company.profile.displayName} banner`}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <CardContent className="relative pt-10">
              <div
                className="absolute -top-9 left-6 flex h-18 w-18 items-center justify-center overflow-hidden rounded-2xl border-4 border-surface text-xl font-bold text-inverse shadow-md"
                style={{ backgroundColor: accentColor }}
              >
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt={`${company.profile.displayName} logo`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (company.profile.displayName || company.legalName)
                    .slice(0, 2)
                    .toUpperCase()
                )}
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-bold text-midnight-navy sm:text-2xl">
                      {company.profile.displayName || company.legalName}
                    </h1>
                    <Badge
                      variant={
                        company.verificationStatus === "APPROVED"
                          ? "success"
                          : company.verificationStatus === "REJECTED"
                            ? "error"
                            : "warning"
                      }
                    >
                      {company.verificationStatus}
                    </Badge>
                    <Badge
                      variant={
                        company.accountStatus === "ACTIVE"
                          ? "information"
                          : "error"
                      }
                    >
                      {company.accountStatus}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-secondary-foreground">
                    Legal Name: <strong>{company.legalName}</strong> • Tenant
                    ID: <span className="font-mono text-xs">{company.id}</span>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Active Notices */}
          {company.rejectionReason && (
            <Alert variant="error">
              <strong>Previous Rejection Reason:</strong>{" "}
              {company.rejectionReason}
            </Alert>
          )}
          {company.statusReason && (
            <Alert variant="warning">
              <strong>Account Status Note ({company.accountStatus}):</strong>{" "}
              {company.statusReason}
            </Alert>
          )}

          {/* Main 2-Column Layout */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Legal & Profile Info */}
            <div className="space-y-6 lg:col-span-7">
              <Card>
                <CardHeader className="border-b border-border">
                  <CardTitle>Corporate Registration Credentials</CardTitle>
                  <CardDescription>
                    Verify these official business details before approving.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium text-muted">
                      Legal Company Name
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-foreground">
                      {company.legalName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted">
                      Business Registration No. (BR)
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-foreground">
                      {company.registrationNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted">
                      Official Business Email
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-foreground">
                      {company.businessEmail}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted">
                      Corporate Domain
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-foreground">
                      {company.domain || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted">
                      Registered Date
                    </p>
                    <p className="mt-0.5 text-sm text-foreground">
                      {formatDate(company.createdAt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted">
                      Last Verified Date
                    </p>
                    <p className="mt-0.5 text-sm text-foreground">
                      {formatDate(company.verifiedAt)}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="border-b border-border">
                  <CardTitle>Company Profile &amp; Branding Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-medium text-muted">Industry</p>
                      <p className="mt-0.5 text-sm font-semibold text-foreground">
                        {company.profile.industry || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted">
                        Company Size
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-foreground">
                        {company.profile.companySize} employees
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted">Website</p>
                      <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-primary">
                        <Globe className="h-3.5 w-3.5" aria-hidden />
                        <span>{company.profile.website || "—"}</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted">Location</p>
                      <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-foreground">
                        <MapPin className="h-3.5 w-3.5 text-muted" aria-hidden />
                        <span>
                          {[
                            company.profile.location?.city,
                            company.profile.location?.country,
                          ]
                            .filter(Boolean)
                            .join(", ") || "—"}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-muted">Tagline</p>
                    <p className="mt-0.5 text-sm text-foreground">
                      {company.profile.tagline || "Not provided yet"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-muted">
                      Description
                    </p>
                    <p className="mt-0.5 whitespace-pre-line text-sm text-secondary-foreground">
                      {company.profile.description || "Not provided yet"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right: Super Admin Actions (Verification + Suspension/Deactivation) */}
            <div className="space-y-6 lg:col-span-5">
              {/* Verification & Approval Card (Screen 07) */}
              <Card>
                <CardHeader className="border-b border-border">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-primary" aria-hidden />
                    <CardTitle>Verification &amp; Approval</CardTitle>
                  </div>
                  <CardDescription>
                    Approve or reject this corporate tenant&apos;s verification
                    request.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="rounded-lg border border-border bg-background p-3 text-xs text-secondary-foreground">
                    Current verification status:{" "}
                    <strong className="text-foreground">
                      {company.verificationStatus}
                    </strong>
                  </div>

                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <Button
                      variant="success"
                      fullWidth
                      leftIcon={<CheckCircle2 className="h-4 w-4" />}
                      disabled={company.verificationStatus === "APPROVED"}
                      onClick={() => openDialog({ type: "APPROVE" })}
                    >
                      Approve Company
                    </Button>
                    <Button
                      variant="danger"
                      fullWidth
                      leftIcon={<XCircle className="h-4 w-4" />}
                      onClick={() => openDialog({ type: "REJECT" })}
                    >
                      Reject
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Suspension & Deactivation Card (Screen 08) */}
              <Card className="border-red-200/80">
                <CardHeader className="border-b border-border">
                  <div className="flex items-center gap-2">
                    <AlertTriangle
                      className="h-5 w-5 text-error-text"
                      aria-hidden
                    />
                    <CardTitle>Account Status Controls</CardTitle>
                  </div>
                  <CardDescription>
                    Suspend, deactivate, or reactivate this corporate tenant.
                    Destructive actions require a mandatory audit reason.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="rounded-lg border border-border bg-background p-3 text-xs text-secondary-foreground">
                    Current account status:{" "}
                    <strong className="text-foreground">
                      {company.accountStatus}
                    </strong>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {company.accountStatus !== "ACTIVE" && (
                      <Button
                        variant="success"
                        fullWidth
                        leftIcon={<CheckCircle2 className="h-4 w-4" />}
                        onClick={() =>
                          openDialog({
                            type: "STATUS",
                            targetStatus: "ACTIVE",
                          })
                        }
                      >
                        Reactivate Company (Set Active)
                      </Button>
                    )}

                    {company.accountStatus !== "SUSPENDED" && (
                      <Button
                        variant="outline"
                        fullWidth
                        leftIcon={<Ban className="h-4 w-4 text-warning-text" />}
                        onClick={() =>
                          openDialog({
                            type: "STATUS",
                            targetStatus: "SUSPENDED",
                          })
                        }
                      >
                        Suspend Company
                      </Button>
                    )}

                    {company.accountStatus !== "DEACTIVATED" && (
                      <Button
                        variant="danger"
                        fullWidth
                        leftIcon={<Power className="h-4 w-4" />}
                        onClick={() =>
                          openDialog({
                            type: "STATUS",
                            targetStatus: "DEACTIVATED",
                          })
                        }
                      >
                        Deactivate Company
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}

      {/* Confirmation Dialog (Approve / Reject / Suspend / Deactivate / Reactivate) */}
      {dialogConfig && (
        <ConfirmDialog
          open={Boolean(dialogAction)}
          onClose={closeDialog}
          onConfirm={() => void handleConfirmAction()}
          title={dialogConfig.title}
          description={dialogConfig.description}
          confirmLabel={dialogConfig.confirmLabel}
          danger={dialogConfig.danger}
          loading={submitting}
        >
          {requiresReason && (
            <Textarea
              label="Reason (Required)"
              required
              rows={3}
              placeholder="Explain the verification or compliance reason (min. 5 characters)..."
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (reasonError) setReasonError(null);
              }}
              error={reasonError || undefined}
              disabled={submitting}
            />
          )}
        </ConfirmDialog>
      )}
    </div>
  );
}
