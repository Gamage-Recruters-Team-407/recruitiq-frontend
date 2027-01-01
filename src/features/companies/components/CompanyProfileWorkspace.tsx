"use client";

// DEV-05 | Screens 02–05: Company Onboarding, Profile Management, Employer Branding & Verification Status
// Renders content-only (no custom sidebar — designed to sit inside DEV-03's shared Company Admin layout).
// Uses 100% live DEV-05 backend APIs (no mock data).
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  ImageIcon,
  Palette,
  RefreshCw,
  Rocket,
  Save,
  ShieldCheck,
  Sparkles,
  Upload,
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
  EmptyState,
  ErrorState,
  Input,
  Select,
  Skeleton,
  Textarea,
  useToast,
} from "@/components/ui";
import { cn } from "@/utils/cn";
import {
  companiesApi,
  extractCompanyApiError,
  getActiveCompanyId,
  resolveBrandingAssetUrl,
  saveActiveCompanyId,
} from "../services/companiesApi";
import type { CompanyDetails, CompanySize } from "../types";
import {
  BRAND_COLOR_SWATCHES,
  COMPANY_SIZE_OPTIONS,
  INDUSTRY_OPTIONS,
  updateCompanyProfileFormSchema,
} from "../utils/validation";

type WorkspaceTab = "onboarding" | "profile" | "branding" | "verification";

interface ProfileFormState {
  displayName: string;
  tagline: string;
  description: string;
  industry: string;
  companySize: CompanySize;
  website: string;
  address: string;
  city: string;
  country: string;
  linkedin: string;
  twitter: string;
  facebook: string;
  github: string;
  brandColor: string;
  isPublic: boolean;
}

const EMPTY_FORM: ProfileFormState = {
  displayName: "",
  tagline: "",
  description: "",
  industry: "Information Technology",
  companySize: "11-50",
  website: "",
  address: "",
  city: "",
  country: "Sri Lanka",
  linkedin: "",
  twitter: "",
  facebook: "",
  github: "",
  brandColor: "#2563EB",
  isPublic: true,
};

function companyToFormState(company: CompanyDetails): ProfileFormState {
  return {
    displayName: company.profile.displayName || company.legalName,
    tagline: company.profile.tagline || "",
    description: company.profile.description || "",
    industry: company.profile.industry || "Information Technology",
    companySize: company.profile.companySize || "11-50",
    website: company.profile.website || "",
    address: company.profile.location?.address || "",
    city: company.profile.location?.city || "",
    country: company.profile.location?.country || "",
    linkedin: company.profile.socialLinks?.linkedin || "",
    twitter: company.profile.socialLinks?.twitter || "",
    facebook: company.profile.socialLinks?.facebook || "",
    github: company.profile.socialLinks?.github || "",
    brandColor: company.profile.brandColor || "#2563EB",
    isPublic: company.profile.isPublic ?? true,
  };
}

function formatIsoDate(value?: string | null): string {
  if (!value) return "—";
  const datePart = value.split("T")[0];
  return datePart || value;
}

const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

export function CompanyProfileWorkspace() {
  const searchParams = useSearchParams();
  const toast = useToast();

  const initialTabParam = searchParams.get("tab");
  const initialTab: WorkspaceTab =
    initialTabParam === "onboarding" ||
    initialTabParam === "profile" ||
    initialTabParam === "branding" ||
    initialTabParam === "verification"
      ? initialTabParam
      : "profile";

  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialTab);
  const [companyIdInput, setCompanyIdInput] = useState("");
  const [company, setCompany] = useState<CompanyDetails | null>(null);
  const [form, setForm] = useState<ProfileFormState>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingAsset, setUploadingAsset] = useState<
    "logo" | "banner" | null
  >(null);
  const [localLogoPreview, setLocalLogoPreview] = useState<string | null>(null);
  const [localBannerPreview, setLocalBannerPreview] = useState<string | null>(
    null
  );

  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const bannerInputRef = useRef<HTMLInputElement | null>(null);

  const fetchCompany = useCallback(async (id: string) => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await companiesApi.getCompanyById(id);
      setCompany(data);
      setForm(companyToFormState(data));
      setCompanyIdInput(data.id);
      saveActiveCompanyId(data.id);
    } catch (err) {
      const { message } = extractCompanyApiError(err);
      setCompany(null);
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const queryId = searchParams.get("companyId")?.trim();
    const storedId = getActiveCompanyId();
    const targetId = queryId || storedId;

    if (targetId) {
      setCompanyIdInput(targetId);
      void fetchCompany(targetId);
    } else {
      setCompany(null);
      setLoading(false);
    }
  }, [fetchCompany, searchParams]);

  function updateField<K extends keyof ProfileFormState>(
    key: K,
    value: ProfileFormState[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  async function saveProfile(extra?: { onboardingCompleted?: boolean }) {
    if (!company) return;

    const parsed = updateCompanyProfileFormSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      toast({
        variant: "error",
        message: "Please fix the highlighted fields before saving.",
      });
      return;
    }

    setFieldErrors({});
    setSaving(true);

    const v = parsed.data;
    const payload = {
      displayName: v.displayName,
      tagline: v.tagline,
      description: v.description,
      industry: v.industry,
      companySize: v.companySize,
      website: v.website ?? "",
      location: {
        address: v.address,
        city: v.city,
        country: v.country,
      },
      socialLinks: {
        linkedin: v.linkedin ?? "",
        twitter: v.twitter ?? "",
        facebook: v.facebook ?? "",
        github: v.github ?? "",
      },
      brandColor: v.brandColor || null,
      isPublic: v.isPublic,
      ...(extra?.onboardingCompleted !== undefined
        ? { onboardingCompleted: extra.onboardingCompleted }
        : {}),
    };

    try {
      const updated = await companiesApi.updateCompanyProfile(
        company.id,
        payload
      );
      setCompany(updated);
      setForm(companyToFormState(updated));
      toast({
        variant: "success",
        message: extra?.onboardingCompleted
          ? "Company onboarding completed successfully!"
          : "Company profile saved successfully!",
      });
    } catch (err) {
      const { message, fieldErrors: apiFieldErrors } =
        extractCompanyApiError(err);
      if (Object.keys(apiFieldErrors).length > 0) {
        setFieldErrors(apiFieldErrors);
      }
      toast({ variant: "error", message });
    } finally {
      setSaving(false);
    }
  }

  async function handleAssetUpload(
    assetType: "logo" | "banner",
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !company) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      toast({
        variant: "error",
        message: "Only PNG, JPG, and WebP images are allowed.",
      });
      return;
    }

    const maxBytes = assetType === "logo" ? 2 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      toast({
        variant: "error",
        message:
          assetType === "logo"
            ? "Logo file is too large. Maximum allowed size is 2 MB."
            : "Banner file is too large. Maximum allowed size is 5 MB.",
      });
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    if (assetType === "logo") {
      setLocalLogoPreview(previewUrl);
    } else {
      setLocalBannerPreview(previewUrl);
    }

    setUploadingAsset(assetType);
    try {
      const updated = await companiesApi.uploadBrandingAsset(
        company.id,
        assetType,
        file
      );
      setCompany(updated);
      toast({
        variant: "success",
        message: `Company ${assetType} uploaded successfully!`,
      });
    } catch (err) {
      const { message } = extractCompanyApiError(err);
      toast({ variant: "error", message });
    } finally {
      setUploadingAsset(null);
    }
  }

  function handleLoadById(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = companyIdInput.trim();
    if (!trimmed) return;
    void fetchCompany(trimmed);
  }

  const isAccountLocked = company ? company.accountStatus !== "ACTIVE" : false;
  const displayLogoUrl =
    localLogoPreview || resolveBrandingAssetUrl(company?.profile.logoUrl);
  const displayBannerUrl =
    localBannerPreview || resolveBrandingAssetUrl(company?.profile.bannerUrl);
  const accentColor =
    /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(form.brandColor)
      ? form.brandColor
      : "#2563EB";

  const checklist = [
    {
      label: "Company display name & bio added",
      done:
        form.displayName.trim().length >= 2 &&
        form.description.trim().length >= 15,
    },
    {
      label: "Headquarters location configured",
      done: Boolean(form.city.trim() && form.country.trim()),
    },
    {
      label: "Website or social profile linked",
      done: Boolean(
        form.website.trim() ||
          form.linkedin.trim() ||
          form.github.trim() ||
          form.twitter.trim()
      ),
    },
    {
      label: "Employer logo uploaded",
      done: Boolean(displayLogoUrl),
    },
  ];
  const completedCount = checklist.filter((item) => item.done).length;
  const completionPct = Math.round((completedCount / checklist.length) * 100);

  const TABS: Array<{
    id: WorkspaceTab;
    label: string;
    icon: typeof Building2;
  }> = [
    { id: "onboarding", label: "Onboarding", icon: Rocket },
    { id: "profile", label: "General Profile", icon: Building2 },
    { id: "branding", label: "Branding & Logo", icon: Palette },
    { id: "verification", label: "Verification Status", icon: ShieldCheck },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-midnight-navy">
              Company Profile &amp; Settings
            </h1>
            <Badge variant="information">Company Admin</Badge>
          </div>
          <p className="mt-1 text-sm text-secondary-foreground">
            Manage onboarding, public company profile, employer branding, and
            verification status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {company ? (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={() => void fetchCompany(company.id)}
              loading={loading}
            >
              Refresh
            </Button>
          ) : (
            <Link href="/company-registration">
              <Button variant="primary" size="sm">
                Register Company
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="space-y-4">
          <Card>
            <CardContent className="space-y-3">
              <Skeleton className="h-6 w-56" />
              <Skeleton className="h-4 w-96" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-24 w-full" />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Error State (Live API Error) */}
      {!loading && loadError && !company && (
        <Card>
          <ErrorState
            title="Could not load company profile"
            description={loadError}
            action={
              <div className="mt-2 flex flex-col items-center gap-3 sm:flex-row">
                <form
                  onSubmit={handleLoadById}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={companyIdInput}
                    onChange={(e) => setCompanyIdInput(e.target.value)}
                    placeholder="Enter Company Tenant ID"
                    aria-label="Company Tenant ID"
                    className="h-10 w-60 rounded-md border border-border bg-surface px-3 text-sm text-foreground placeholder:text-muted"
                  />
                  <Button type="submit" variant="primary" size="sm">
                    Load Company
                  </Button>
                </form>
                <Link href="/company-registration">
                  <Button variant="outline" size="sm">
                    Register New Company
                  </Button>
                </Link>
              </div>
            }
          />
        </Card>
      )}

      {/* Empty State (No Company Registered Yet) */}
      {!loading && !loadError && !company && (
        <Card>
          <EmptyState
            title="No company workspace selected"
            description="Register your corporate account first, or load an existing Company Tenant ID from your backend database."
            action={
              <div className="mt-3 flex flex-col items-center gap-3 sm:flex-row">
                <Link href="/company-registration">
                  <Button variant="primary">Register Your Company</Button>
                </Link>
                <form
                  onSubmit={handleLoadById}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={companyIdInput}
                    onChange={(e) => setCompanyIdInput(e.target.value)}
                    placeholder="Paste Company ID"
                    aria-label="Company ID"
                    className="h-10 w-56 rounded-md border border-border bg-surface px-3 text-sm text-foreground placeholder:text-muted"
                  />
                  <Button type="submit" variant="outline">
                    Load
                  </Button>
                </form>
              </div>
            }
          />
        </Card>
      )}

      {/* Live Company Content */}
      {!loading && company && (
        <>
          {isAccountLocked && (
            <Alert variant="error">
              <strong>Account {company.accountStatus}:</strong> Profile and
              branding updates are disabled while your corporate account is{" "}
              {company.accountStatus.toLowerCase()}.
              {company.statusReason ? ` Reason: ${company.statusReason}` : ""}
            </Alert>
          )}

          {/* Company Summary Header Card */}
          <Card>
            <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4 min-w-0">
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border text-inverse font-bold text-lg shadow-sm"
                  style={{ backgroundColor: accentColor }}
                >
                  {displayLogoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={displayLogoUrl}
                      alt={`${company.profile.displayName} logo`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (company.profile.displayName || company.legalName)
                      .slice(0, 2)
                      .toUpperCase()
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-lg font-bold text-midnight-navy">
                      {company.profile.displayName || company.legalName}
                    </h2>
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
                  <p className="mt-0.5 truncate text-xs text-secondary-foreground">
                    BR: {company.registrationNumber} • {company.businessEmail} •
                    Tenant ID: <span className="font-mono">{company.id}</span>
                  </p>
                </div>
              </div>

              {company.verificationStatus === "APPROVED" &&
                company.accountStatus === "ACTIVE" &&
                form.isPublic && (
                  <Link href={`/companies/${company.id}`}>
                    <Button
                      variant="outline"
                      size="sm"
                      rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
                    >
                      View Public Profile
                    </Button>
                  </Link>
                )}
            </CardContent>
          </Card>

          {/* Navigation Tabs */}
          <div
            role="tablist"
            aria-label="Company profile sections"
            className="flex flex-wrap gap-2 border-b border-border pb-3"
          >
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(id)}
                  className={cn(
                    "rq-focus inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer",
                    active
                      ? "bg-primary text-inverse shadow-sm"
                      : "bg-surface text-secondary-foreground border border-border hover:bg-surface-secondary hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: COMPANY ONBOARDING */}
          {activeTab === "onboarding" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Card className="lg:col-span-4 h-fit">
                <CardHeader className="border-b border-border">
                  <div className="flex items-center justify-between">
                    <CardTitle>Onboarding Progress</CardTitle>
                    <Badge
                      variant={
                        company.profile.onboardingCompleted
                          ? "success"
                          : "information"
                      }
                    >
                      {company.profile.onboardingCompleted
                        ? "Completed"
                        : `${completionPct}%`}
                    </Badge>
                  </div>
                  <CardDescription>
                    Complete these details to make your company stand out to top
                    candidates.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-secondary">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>

                  <ul className="space-y-3">
                    {checklist.map((item) => (
                      <li
                        key={item.label}
                        className="flex items-start gap-2.5 text-sm"
                      >
                        <CheckCircle2
                          className={cn(
                            "mt-0.5 h-4 w-4 shrink-0",
                            item.done ? "text-success" : "text-border"
                          )}
                          aria-hidden
                        />
                        <span
                          className={
                            item.done
                              ? "font-medium text-foreground"
                              : "text-secondary-foreground"
                          }
                        >
                          {item.label}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    variant="outline"
                    size="sm"
                    fullWidth
                    leftIcon={<Palette className="h-4 w-4" />}
                    onClick={() => setActiveTab("branding")}
                  >
                    Go to Logo &amp; Banner Upload
                  </Button>
                </CardContent>
              </Card>

              <Card className="lg:col-span-8">
                <CardHeader className="border-b border-border">
                  <CardTitle>Complete Your Corporate Onboarding</CardTitle>
                  <CardDescription>
                    Add your company story, office address, and social links so
                    HR recruiters and candidates see a complete profile.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    label="Company Tagline"
                    placeholder="e.g. Building Sri Lanka's next-gen fintech platforms"
                    helperText={`${form.tagline.length}/160 characters`}
                    value={form.tagline}
                    onChange={(e) => updateField("tagline", e.target.value)}
                    error={fieldErrors.tagline}
                    disabled={saving || isAccountLocked}
                  />

                  <Textarea
                    label="About Your Company"
                    rows={4}
                    placeholder="Describe your mission, team culture, tech stack, and career growth opportunities..."
                    helperText={`${form.description.length}/3000 characters`}
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    error={fieldErrors.description}
                    disabled={saving || isAccountLocked}
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Input
                      label="Street Address"
                      placeholder="No. 42, Galle Road"
                      value={form.address}
                      onChange={(e) => updateField("address", e.target.value)}
                      error={fieldErrors.address}
                      disabled={saving || isAccountLocked}
                    />
                    <Input
                      label="City"
                      placeholder="Colombo"
                      value={form.city}
                      onChange={(e) => updateField("city", e.target.value)}
                      error={fieldErrors.city}
                      disabled={saving || isAccountLocked}
                    />
                    <Input
                      label="Country"
                      placeholder="Sri Lanka"
                      value={form.country}
                      onChange={(e) => updateField("country", e.target.value)}
                      error={fieldErrors.country}
                      disabled={saving || isAccountLocked}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="LinkedIn URL"
                      type="url"
                      placeholder="https://linkedin.com/company/your-company"
                      value={form.linkedin}
                      onChange={(e) => updateField("linkedin", e.target.value)}
                      error={fieldErrors.linkedin}
                      disabled={saving || isAccountLocked}
                    />
                    <Input
                      label="GitHub / Portfolio URL"
                      type="url"
                      placeholder="https://github.com/your-company"
                      value={form.github}
                      onChange={(e) => updateField("github", e.target.value)}
                      error={fieldErrors.github}
                      disabled={saving || isAccountLocked}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
                    <Button
                      variant="outline"
                      onClick={() => void saveProfile()}
                      loading={saving}
                      disabled={isAccountLocked}
                    >
                      Save Draft
                    </Button>
                    <Button
                      variant="primary"
                      leftIcon={<Sparkles className="h-4 w-4" />}
                      onClick={() =>
                        void saveProfile({ onboardingCompleted: true })
                      }
                      loading={saving}
                      disabled={isAccountLocked}
                    >
                      Complete Onboarding
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB 2: GENERAL PROFILE MANAGEMENT */}
          {activeTab === "profile" && (
            <div className="space-y-6">
              <Card>
                <CardHeader className="border-b border-border">
                  <CardTitle>Verified Legal Identity (Read-Only)</CardTitle>
                  <CardDescription>
                    Legal registration details are locked after registration for
                    compliance and tenant isolation.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-medium text-muted">
                      Legal Company Name
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {company.legalName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted">
                      Business Registration No. (BR)
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {company.registrationNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted">
                      Official Business Email
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {company.businessEmail}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="border-b border-border">
                  <CardTitle>Company Profile Details</CardTitle>
                  <CardDescription>
                    Update your public display information, industry
                    classification, contact links, and directory visibility.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Display Name"
                      required
                      value={form.displayName}
                      onChange={(e) =>
                        updateField("displayName", e.target.value)
                      }
                      error={fieldErrors.displayName}
                      disabled={saving || isAccountLocked}
                    />
                    <Input
                      label="Company Website"
                      type="url"
                      placeholder="https://company.lk"
                      value={form.website}
                      onChange={(e) => updateField("website", e.target.value)}
                      error={fieldErrors.website}
                      disabled={saving || isAccountLocked}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Select
                      label="Industry"
                      required
                      options={INDUSTRY_OPTIONS}
                      value={form.industry}
                      onChange={(e) => updateField("industry", e.target.value)}
                      error={fieldErrors.industry}
                      disabled={saving || isAccountLocked}
                    />
                    <Select
                      label="Company Size"
                      required
                      options={COMPANY_SIZE_OPTIONS}
                      value={form.companySize}
                      onChange={(e) =>
                        updateField(
                          "companySize",
                          e.target.value as CompanySize
                        )
                      }
                      error={fieldErrors.companySize}
                      disabled={saving || isAccountLocked}
                    />
                  </div>

                  <Input
                    label="Tagline"
                    placeholder="Short one-line headline about your company"
                    value={form.tagline}
                    onChange={(e) => updateField("tagline", e.target.value)}
                    error={fieldErrors.tagline}
                    disabled={saving || isAccountLocked}
                  />

                  <Textarea
                    label="Company Description"
                    rows={4}
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    error={fieldErrors.description}
                    disabled={saving || isAccountLocked}
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Input
                      label="Address"
                      value={form.address}
                      onChange={(e) => updateField("address", e.target.value)}
                      error={fieldErrors.address}
                      disabled={saving || isAccountLocked}
                    />
                    <Input
                      label="City"
                      value={form.city}
                      onChange={(e) => updateField("city", e.target.value)}
                      error={fieldErrors.city}
                      disabled={saving || isAccountLocked}
                    />
                    <Input
                      label="Country"
                      value={form.country}
                      onChange={(e) => updateField("country", e.target.value)}
                      error={fieldErrors.country}
                      disabled={saving || isAccountLocked}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="LinkedIn"
                      type="url"
                      placeholder="https://linkedin.com/company/..."
                      value={form.linkedin}
                      onChange={(e) => updateField("linkedin", e.target.value)}
                      error={fieldErrors.linkedin}
                      disabled={saving || isAccountLocked}
                    />
                    <Input
                      label="Twitter / X"
                      type="url"
                      placeholder="https://x.com/..."
                      value={form.twitter}
                      onChange={(e) => updateField("twitter", e.target.value)}
                      error={fieldErrors.twitter}
                      disabled={saving || isAccountLocked}
                    />
                    <Input
                      label="Facebook"
                      type="url"
                      placeholder="https://facebook.com/..."
                      value={form.facebook}
                      onChange={(e) => updateField("facebook", e.target.value)}
                      error={fieldErrors.facebook}
                      disabled={saving || isAccountLocked}
                    />
                    <Input
                      label="GitHub"
                      type="url"
                      placeholder="https://github.com/..."
                      value={form.github}
                      onChange={(e) => updateField("github", e.target.value)}
                      error={fieldErrors.github}
                      disabled={saving || isAccountLocked}
                    />
                  </div>

                  <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      {form.isPublic ? (
                        <Eye
                          className="mt-0.5 h-5 w-5 text-primary"
                          aria-hidden
                        />
                      ) : (
                        <EyeOff
                          className="mt-0.5 h-5 w-5 text-muted"
                          aria-hidden
                        />
                      )}
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          Public Company Profile Visibility
                        </p>
                        <p className="text-xs text-secondary-foreground">
                          When enabled, candidates can view your public company
                          profile once your account is Approved &amp; Active.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={form.isPublic}
                      disabled={saving || isAccountLocked}
                      onClick={() => updateField("isPublic", !form.isPublic)}
                      className={cn(
                        "rq-focus relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:opacity-50",
                        form.isPublic ? "bg-primary" : "bg-border"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-block h-4 w-4 transform rounded-full bg-surface shadow-sm transition-transform",
                          form.isPublic ? "translate-x-6" : "translate-x-1"
                        )}
                      />
                    </button>
                  </div>

                  <div className="flex justify-end border-t border-border pt-4">
                    <Button
                      variant="primary"
                      leftIcon={<Save className="h-4 w-4" />}
                      onClick={() => void saveProfile()}
                      loading={saving}
                      disabled={isAccountLocked}
                    >
                      Save Profile Changes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB 3: EMPLOYER BRANDING & LOGO MANAGEMENT */}
          {activeTab === "branding" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <Card>
                  <CardHeader className="border-b border-border">
                    <CardTitle>Company Logo</CardTitle>
                    <CardDescription>
                      PNG, JPG, or WebP • Maximum 2 MB • Recommended square
                      (512×512 px)
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border text-xl font-bold text-inverse shadow-sm"
                        style={{ backgroundColor: accentColor }}
                      >
                        {displayLogoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={displayLogoUrl}
                            alt="Uploaded company logo"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          (form.displayName || company.legalName)
                            .slice(0, 2)
                            .toUpperCase()
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          Employer Brand Mark
                        </p>
                        <p className="text-xs text-secondary-foreground">
                          Displayed across job listings, candidate invitations,
                          and your public page.
                        </p>
                      </div>
                    </div>

                    <div>
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => void handleAssetUpload("logo", e)}
                        className="hidden"
                      />
                      <Button
                        variant="outline"
                        leftIcon={<Upload className="h-4 w-4" />}
                        loading={uploadingAsset === "logo"}
                        disabled={isAccountLocked}
                        onClick={() => logoInputRef.current?.click()}
                      >
                        Upload Logo
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="border-b border-border">
                    <CardTitle>Employer Cover Banner</CardTitle>
                    <CardDescription>
                      PNG, JPG, or WebP • Maximum 5 MB • Recommended 1200×320 px
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div
                      className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-muted bg-background"
                      style={
                        !displayBannerUrl
                          ? {
                              background: `linear-gradient(135deg, #0F172A 0%, ${accentColor} 100%)`,
                            }
                          : undefined
                      }
                    >
                      {displayBannerUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={displayBannerUrl}
                          alt="Uploaded company banner"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-1.5 text-inverse/90">
                          <ImageIcon className="h-7 w-7" aria-hidden />
                          <span className="text-xs font-medium">
                            No banner uploaded yet (using brand gradient)
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end">
                      <input
                        ref={bannerInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => void handleAssetUpload("banner", e)}
                        className="hidden"
                      />
                      <Button
                        variant="outline"
                        leftIcon={<Upload className="h-4 w-4" />}
                        loading={uploadingAsset === "banner"}
                        disabled={isAccountLocked}
                        onClick={() => bannerInputRef.current?.click()}
                      >
                        Upload Banner
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="border-b border-border">
                    <CardTitle>Brand Accent Color</CardTitle>
                    <CardDescription>
                      Customize the accent color shown on your public company
                      profile header.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {BRAND_COLOR_SWATCHES.map((swatch) => {
                        const selected =
                          form.brandColor.toUpperCase() ===
                          swatch.toUpperCase();
                        return (
                          <button
                            key={swatch}
                            type="button"
                            aria-label={`Select color ${swatch}`}
                            onClick={() => updateField("brandColor", swatch)}
                            className={cn(
                              "h-9 w-9 cursor-pointer rounded-full border-2 transition-transform hover:scale-105",
                              selected
                                ? "border-midnight-navy ring-2 ring-primary ring-offset-2"
                                : "border-surface shadow-sm"
                            )}
                            style={{ backgroundColor: swatch }}
                          />
                        );
                      })}
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                      <div className="flex-1">
                        <Input
                          label="Custom Hex Color"
                          placeholder="#2563EB"
                          value={form.brandColor}
                          onChange={(e) =>
                            updateField("brandColor", e.target.value)
                          }
                          error={fieldErrors.brandColor}
                          disabled={saving || isAccountLocked}
                        />
                      </div>
                      <Button
                        variant="primary"
                        leftIcon={<Save className="h-4 w-4" />}
                        loading={saving}
                        disabled={isAccountLocked}
                        onClick={() => void saveProfile()}
                      >
                        Save Brand Color
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="lg:col-span-5">
                <Card className="sticky top-6 overflow-hidden">
                  <CardHeader className="border-b border-border">
                    <CardTitle>Live Candidate Preview</CardTitle>
                    <CardDescription>
                      How job seekers see your company card on RecruitIQ.
                    </CardDescription>
                  </CardHeader>
                  <div
                    className="h-28 w-full overflow-hidden"
                    style={
                      !displayBannerUrl
                        ? {
                            background: `linear-gradient(135deg, #0F172A 0%, ${accentColor} 100%)`,
                          }
                        : undefined
                    }
                  >
                    {displayBannerUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={displayBannerUrl}
                        alt="Preview banner"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <CardContent className="relative pt-10">
                    <div
                      className="absolute -top-8 left-6 flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl border-4 border-surface text-lg font-bold text-inverse shadow-md"
                      style={{ backgroundColor: accentColor }}
                    >
                      {displayLogoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={displayLogoUrl}
                          alt="Preview logo"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        (form.displayName || company.legalName)
                          .slice(0, 2)
                          .toUpperCase()
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-midnight-navy">
                        {form.displayName || company.legalName}
                      </h3>
                      <Badge
                        variant={
                          company.verificationStatus === "APPROVED"
                            ? "success"
                            : "warning"
                        }
                      >
                        {company.verificationStatus}
                      </Badge>
                    </div>

                    <p className="mt-1 text-xs font-medium text-secondary-foreground">
                      {form.industry} • {form.companySize} employees
                      {form.city ? ` • ${form.city}` : ""}
                    </p>

                    <p className="mt-3 text-sm text-foreground">
                      {form.tagline ||
                        "Add a short tagline to highlight your employer brand."}
                    </p>

                    {form.website && (
                      <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                        <Globe className="h-3.5 w-3.5" aria-hidden />
                        <span>{form.website}</span>
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* TAB 4: COMPANY VERIFICATION STATUS */}
          {activeTab === "verification" && (
            <div className="space-y-6">
              {company.verificationStatus === "PENDING" && (
                <Alert variant="warning">
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
                    <div>
                      <p className="font-bold">Verification Pending Review</p>
                      <p className="mt-1 text-xs sm:text-sm">
                        Your company registration is currently queued for review
                        by a RecruitIQ Super Admin. You can complete onboarding
                        and upload your branding now, and publish jobs live once
                        approved.
                      </p>
                    </div>
                  </div>
                </Alert>
              )}

              {company.verificationStatus === "APPROVED" && (
                <Alert variant="success">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0"
                      aria-hidden
                    />
                    <div>
                      <p className="font-bold">
                        Company Verified &amp; Approved!
                      </p>
                      <p className="mt-1 text-xs sm:text-sm">
                        Your corporate tenant was verified on{" "}
                        <strong>{formatIsoDate(company.verifiedAt)}</strong>.
                        You can publish job requisitions and display your public
                        company profile to candidates.
                      </p>
                    </div>
                  </div>
                </Alert>
              )}

              {company.verificationStatus === "REJECTED" && (
                <Alert variant="error">
                  <div className="flex items-start gap-3">
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
                    <div>
                      <p className="font-bold">Verification Rejected</p>
                      <p className="mt-1 text-xs sm:text-sm">
                        <strong>Reason from Super Admin:</strong>{" "}
                        {company.rejectionReason ||
                          "Please review your business registration details and contact platform support."}
                      </p>
                    </div>
                  </div>
                </Alert>
              )}

              <Card>
                <CardHeader className="border-b border-border">
                  <CardTitle>Verification Workflow</CardTitle>
                  <CardDescription>
                    Live compliance status for{" "}
                    <strong>{company.legalName}</strong> (BR:{" "}
                    {company.registrationNumber})
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-green-200 bg-green-50/70 p-4">
                    <p className="text-xs font-bold text-success-text uppercase">
                      Step 01 • Done
                    </p>
                    <p className="mt-1 text-sm font-bold text-midnight-navy">
                      Registration Submitted
                    </p>
                    <p className="mt-1 text-xs text-secondary-foreground">
                      Submitted on {formatIsoDate(company.createdAt)}
                    </p>
                  </div>

                  <div
                    className={cn(
                      "rounded-xl border p-4",
                      company.verificationStatus === "PENDING"
                        ? "border-amber-200 bg-amber-50/70"
                        : "border-green-200 bg-green-50/70"
                    )}
                  >
                    <p
                      className={cn(
                        "text-xs font-bold uppercase",
                        company.verificationStatus === "PENDING"
                          ? "text-warning-text"
                          : "text-success-text"
                      )}
                    >
                      Step 02 •{" "}
                      {company.verificationStatus === "PENDING"
                        ? "In Review"
                        : "Reviewed"}
                    </p>
                    <p className="mt-1 text-sm font-bold text-midnight-navy">
                      Super Admin Verification
                    </p>
                    <p className="mt-1 text-xs text-secondary-foreground">
                      {company.verificationStatus === "PENDING"
                        ? "Checking BR number & corporate details"
                        : `Reviewed on ${formatIsoDate(company.verifiedAt)}`}
                    </p>
                  </div>

                  <div
                    className={cn(
                      "rounded-xl border p-4",
                      company.verificationStatus === "APPROVED"
                        ? "border-green-200 bg-green-50/70"
                        : company.verificationStatus === "REJECTED"
                          ? "border-red-200 bg-red-50/70"
                          : "border-border bg-background"
                    )}
                  >
                    <p
                      className={cn(
                        "text-xs font-bold uppercase",
                        company.verificationStatus === "APPROVED"
                          ? "text-success-text"
                          : company.verificationStatus === "REJECTED"
                            ? "text-error-text"
                            : "text-muted"
                      )}
                    >
                      Step 03 • {company.verificationStatus}
                    </p>
                    <p className="mt-1 text-sm font-bold text-midnight-navy">
                      {company.verificationStatus === "APPROVED"
                        ? "Verified & Live"
                        : company.verificationStatus === "REJECTED"
                          ? "Action Required"
                          : "Awaiting Approval"}
                    </p>
                    <p className="mt-1 text-xs text-secondary-foreground">
                      {company.verificationStatus === "APPROVED"
                        ? "Job publishing & public profile unlocked"
                        : company.verificationStatus === "REJECTED"
                          ? "Address feedback to re-verify"
                          : "Unlocks live job publishing"}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="border-b border-border">
                  <CardTitle>Account Standing &amp; Compliance</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-medium text-muted">
                      Account Status
                    </p>
                    <div className="mt-1.5">
                      <Badge
                        variant={
                          company.accountStatus === "ACTIVE"
                            ? "success"
                            : "error"
                        }
                      >
                        {company.accountStatus}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted">
                      Onboarding Status
                    </p>
                    <div className="mt-1.5">
                      <Badge
                        variant={
                          company.profile.onboardingCompleted
                            ? "success"
                            : "warning"
                        }
                      >
                        {company.profile.onboardingCompleted
                          ? "Completed"
                          : "In Progress"}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted">
                      Public Directory
                    </p>
                    <div className="mt-1.5">
                      <Badge
                        variant={
                          company.verificationStatus === "APPROVED" &&
                          company.accountStatus === "ACTIVE" &&
                          form.isPublic
                            ? "success"
                            : "neutral"
                        }
                      >
                        {company.verificationStatus === "APPROVED" &&
                        company.accountStatus === "ACTIVE" &&
                        form.isPublic
                          ? "Visible to Candidates"
                          : "Hidden Until Approved"}
                      </Badge>
                    </div>
                  </div>

                  {company.statusReason && (
                    <div className="sm:col-span-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-error-text flex items-start gap-2">
                      <AlertTriangle
                        className="h-4 w-4 shrink-0 mt-0.5"
                        aria-hidden
                      />
                      <span>
                        <strong>Admin Note:</strong> {company.statusReason}
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
}
