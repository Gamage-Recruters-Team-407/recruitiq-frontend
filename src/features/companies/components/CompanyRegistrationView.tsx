"use client";

// DEV-05 | Screen 01 — Company Registration Page
import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { Alert, Badge, Button, Input, Select, useToast } from "@/components/ui";
import {
  companiesApi,
  extractCompanyApiError,
} from "../services/companiesApi";
import type { CompanyDetails, CompanySize } from "../types";
import {
  COMPANY_SIZE_OPTIONS,
  INDUSTRY_OPTIONS,
  registerCompanyFormSchema,
} from "../utils/validation";

interface FormState {
  legalName: string;
  displayName: string;
  registrationNumber: string;
  businessEmail: string;
  domain: string;
  website: string;
  industry: string;
  companySize: CompanySize | "";
  city: string;
  country: string;
}

const INITIAL_FORM: FormState = {
  legalName: "",
  displayName: "",
  registrationNumber: "",
  businessEmail: "",
  domain: "",
  website: "",
  industry: "",
  companySize: "",
  city: "",
  country: "Sri Lanka",
};

const ONBOARDING_STEPS = [
  {
    number: "01",
    title: "Register Corporate Account",
    description: "Submit official business details & BR no.",
    active: true,
  },
  {
    number: "02",
    title: "Onboarding & Branding",
    description: "Add description, logo & public profile.",
    active: false,
  },
  {
    number: "03",
    title: "Super Admin Verification",
    description: "Get verified to publish jobs live.",
    active: false,
  },
];

export function CompanyRegistrationView() {
  const toast = useToast();
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdCompany, setCreatedCompany] = useState<CompanyDetails | null>(
    null
  );

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (serverError) {
      setServerError(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const parsed = registerCompanyFormSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      setServerError("Please fix the highlighted fields before continuing.");
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const data = parsed.data;
      const location =
        data.city || data.country
          ? {
              ...(data.city ? { city: data.city } : {}),
              ...(data.country ? { country: data.country } : {}),
            }
          : undefined;

      const created = await companiesApi.registerCompany({
        legalName: data.legalName,
        ...(data.displayName ? { displayName: data.displayName } : {}),
        registrationNumber: data.registrationNumber,
        businessEmail: data.businessEmail,
        ...(data.domain ? { domain: data.domain } : {}),
        ...(data.website ? { website: data.website } : {}),
        industry: data.industry,
        companySize: data.companySize,
        ...(location ? { location } : {}),
      });

      setCreatedCompany(created);
      toast({
        variant: "success",
        message: "Company registered! Your account is now pending verification.",
      });
    } catch (err) {
      const { message, fieldErrors: apiFieldErrors } =
        extractCompanyApiError(err);
      if (Object.keys(apiFieldErrors).length > 0) {
        setFieldErrors(apiFieldErrors);
      }
      setServerError(message);
      toast({
        variant: "error",
        message,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Top Header */}
      <header className="sticky top-0 z-20 border-b border-border bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="rq-focus inline-flex items-center rounded-md"
            aria-label="RecruitIQ home"
          >
            <Image
              src="/recruitiq-logo.png"
              alt="RecruitIQ"
              width={2000}
              height={500}
              sizes="128px"
              priority
              className="h-8 w-auto"
            />
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-secondary-foreground sm:inline">
              Already registered?
            </span>
            <Link href="/login">
              <Button variant="outline" size="sm">
                Sign in
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid w-full grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Employer Info Panel */}
          <aside className="rq-animate-fade-up lg:col-span-4 rounded-2xl border border-[#d6eef0] bg-gradient-to-br from-[#eff6ff] via-[#f0fdfa] to-[#ecfeff] p-6 sm:p-7 shadow-card">
            <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-primary shadow-sm">
              <Building2 className="h-5 w-5" aria-hidden />
            </div>

            <p className="text-xs font-bold tracking-wider text-teal-hover uppercase">
              For Employers
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-midnight-navy sm:text-[26px] leading-tight">
              Meet people ready to grow.
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-secondary-foreground">
              Register your corporate tenant on RecruitIQ for AI candidate
              matching and structured hiring.
            </p>

            <ol className="mt-6 space-y-4 border-t border-border/70 pt-6">
              {ONBOARDING_STEPS.map((step) => (
                <li key={step.number} className="flex items-start gap-3">
                  <span
                    className={
                      step.active
                        ? "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-inverse shadow-sm"
                        : "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-xs font-semibold text-muted"
                    }
                  >
                    {step.number}
                  </span>
                  <div>
                    <p
                      className={
                        step.active
                          ? "text-sm font-semibold text-midnight-navy"
                          : "text-sm font-medium text-secondary-foreground"
                      }
                    >
                      {step.title}
                    </p>
                    <p className="text-xs text-muted">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-border/80 bg-surface/90 p-3.5">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-teal-hover"
                aria-hidden
              />
              <p className="text-xs leading-relaxed text-secondary-foreground">
                Isolated tenant workspace &amp; role-based HR access.
              </p>
            </div>
          </aside>

          {/* Right Form Card / Success Confirmation */}
          <section className="rq-animate-scale-in lg:col-span-8 rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-card">
            {createdCompany ? (
              <div className="space-y-6 py-2">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-100 text-success-text">
                    <CheckCircle2 className="h-6 w-6" aria-hidden />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-bold text-midnight-navy">
                        Company Registered Successfully!
                      </h2>
                      <Badge variant="warning">
                        {createdCompany.verificationStatus}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-secondary-foreground">
                      Your corporate tenant has been created in RecruitIQ and
                      submitted for Super Admin verification.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-background p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium text-muted">
                      Legal Company Name
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-foreground">
                      {createdCompany.legalName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted">
                      Business Registration No.
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-foreground">
                      {createdCompany.registrationNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted">
                      Official Business Email
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-foreground">
                      {createdCompany.businessEmail}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted">
                      Tenant ID
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-semibold text-foreground">
                      {createdCompany.id}
                    </p>
                  </div>
                </div>

                <Alert variant="information">
                  Next step: Complete your company onboarding profile &amp;
                  branding while a RecruitIQ Super Admin reviews your
                  verification request.
                </Alert>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setCreatedCompany(null);
                      setForm(INITIAL_FORM);
                    }}
                  >
                    Register Another Company
                  </Button>
                  <div className="flex flex-wrap items-center gap-3">
                    <Link href="/">
                      <Button variant="ghost">Back to Home</Button>
                    </Link>
                    <Link href={`/company-admin/company-profile?companyId=${createdCompany.id}&tab=onboarding`}>
                      <Button
                        variant="primary"
                        rightIcon={<ArrowRight className="h-4 w-4" />}
                      >
                        Continue to Onboarding
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-6">
                  <h2 className="text-xl font-bold tracking-tight text-midnight-navy sm:text-2xl">
                    Register Your Company
                  </h2>
                  <p className="mt-1 text-sm text-secondary-foreground">
                    Enter your legal &amp; contact details to create your
                    corporate workspace.
                  </p>
                </div>

                {serverError && (
                  <div className="mb-5">
                    <Alert variant="error">{serverError}</Alert>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Legal Company Name"
                      name="legalName"
                      required
                      placeholder="e.g. TechNova Solutions Pvt Ltd"
                      value={form.legalName}
                      onChange={(e) => updateField("legalName", e.target.value)}
                      error={fieldErrors.legalName}
                      disabled={submitting}
                    />
                    <Input
                      label="Display Name"
                      name="displayName"
                      placeholder="e.g. TechNova"
                      value={form.displayName}
                      onChange={(e) =>
                        updateField("displayName", e.target.value)
                      }
                      error={fieldErrors.displayName}
                      disabled={submitting}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Business Reg. No. (BR)"
                      name="registrationNumber"
                      required
                      placeholder="e.g. PV-908123"
                      value={form.registrationNumber}
                      onChange={(e) =>
                        updateField("registrationNumber", e.target.value)
                      }
                      error={fieldErrors.registrationNumber}
                      disabled={submitting}
                    />
                    <Input
                      label="Official Business Email"
                      name="businessEmail"
                      type="email"
                      required
                      placeholder="e.g. hr@technova.lk"
                      value={form.businessEmail}
                      onChange={(e) =>
                        updateField("businessEmail", e.target.value)
                      }
                      error={fieldErrors.businessEmail}
                      disabled={submitting}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Corporate Domain"
                      name="domain"
                      placeholder="e.g. technova.lk"
                      value={form.domain}
                      onChange={(e) => updateField("domain", e.target.value)}
                      error={fieldErrors.domain}
                      disabled={submitting}
                    />
                    <Input
                      label="Company Website"
                      name="website"
                      type="url"
                      placeholder="https://technova.lk"
                      value={form.website}
                      onChange={(e) => updateField("website", e.target.value)}
                      error={fieldErrors.website}
                      disabled={submitting}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Select
                      label="Industry"
                      name="industry"
                      required
                      placeholder="Select industry"
                      options={INDUSTRY_OPTIONS}
                      value={form.industry}
                      onChange={(e) => updateField("industry", e.target.value)}
                      error={fieldErrors.industry}
                      disabled={submitting}
                    />
                    <Select
                      label="Company Size"
                      name="companySize"
                      required
                      placeholder="Select size (e.g. 51–200)"
                      options={COMPANY_SIZE_OPTIONS}
                      value={form.companySize}
                      onChange={(e) =>
                        updateField(
                          "companySize",
                          e.target.value as CompanySize | ""
                        )
                      }
                      error={fieldErrors.companySize}
                      disabled={submitting}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="City"
                      name="city"
                      placeholder="e.g. Colombo"
                      value={form.city}
                      onChange={(e) => updateField("city", e.target.value)}
                      error={fieldErrors.city}
                      disabled={submitting}
                    />
                    <Input
                      label="Country"
                      name="country"
                      placeholder="e.g. Sri Lanka"
                      value={form.country}
                      onChange={(e) => updateField("country", e.target.value)}
                      error={fieldErrors.country}
                      disabled={submitting}
                    />
                  </div>

                  <Alert variant="information" className="py-3">
                    New corporate accounts start in{" "}
                    <strong>Pending Verification</strong> until approved by a
                    RecruitIQ Super Admin.
                  </Alert>

                  <div className="flex flex-col-reverse items-stretch justify-between gap-3 pt-2 sm:flex-row sm:items-center">
                    <Link href="/">
                      <Button
                        variant="outline"
                        leftIcon={<ArrowLeft className="h-4 w-4" />}
                        fullWidth
                      >
                        Back to Home
                      </Button>
                    </Link>

                    <Button
                      type="submit"
                      variant="primary"
                      loading={submitting}
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      Register Company
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-muted sm:flex-row sm:px-6 lg:px-8">
          <span>© 2026 RecruitIQ</span>
          <div className="flex items-center gap-5">
            <Link href="/contact" className="hover:text-foreground">
              Contact
            </Link>
            <Link href="/privacy-policy" className="hover:text-foreground">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-foreground">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
