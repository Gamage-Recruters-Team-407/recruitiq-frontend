"use client";

// DEV-05 | Screen 06 — Super Admin Company Listing Page
// Content-only (wrapped in DEV-03's UnifiedDashboardLayout). 100% live backend APIs.
import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  ErrorState,
  Pagination,
  SearchInput,
  Select,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type Option,
} from "@/components/ui";
import { resolveBrandingAssetUrl } from "@/features/companies/services/companiesApi";
import type {
  AccountStatus,
  CompanyDetails,
  VerificationStatus,
} from "@/features/companies/types";
import {
  administrationApi,
  extractAdminApiError,
} from "../services/administrationApi";

const VERIFICATION_FILTER_OPTIONS: readonly Option<string>[] = [
  { value: "", label: "All Verification" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

const ACCOUNT_STATUS_FILTER_OPTIONS: readonly Option<string>[] = [
  { value: "", label: "All Account Status" },
  { value: "ACTIVE", label: "Active" },
  { value: "SUSPENDED", label: "Suspended" },
  { value: "DEACTIVATED", label: "Deactivated" },
];

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  return iso.split("T")[0] || iso;
}

export function SuperAdminCompaniesView() {
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [verificationFilter, setVerificationFilter] = useState("");
  const [accountStatusFilter, setAccountStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [companies, setCompanies] = useState<CompanyDetails[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCompanies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await administrationApi.listCompanies({
        q: searchQuery || undefined,
        verificationStatus: (verificationFilter || undefined) as
          | VerificationStatus
          | undefined,
        accountStatus: (accountStatusFilter || undefined) as
          | AccountStatus
          | undefined,
        page,
        limit: 10,
      });
      setCompanies(data.items);
      setTotal(data.pagination.total);
      setTotalPages(data.pagination.totalPages);
    } catch (err) {
      const { message } = extractAdminApiError(err);
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [accountStatusFilter, page, searchQuery, verificationFilter]);

  useEffect(() => {
    void loadCompanies();
  }, [loadCompanies]);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  }

  function handleClearFilters() {
    setSearchInput("");
    setSearchQuery("");
    setVerificationFilter("");
    setAccountStatusFilter("");
    setPage(1);
  }

  const pendingOnPage = companies.filter(
    (c) => c.verificationStatus === "PENDING"
  ).length;
  const approvedOnPage = companies.filter(
    (c) => c.verificationStatus === "APPROVED"
  ).length;
  const restrictedOnPage = companies.filter(
    (c) => c.accountStatus !== "ACTIVE"
  ).length;

  const hasActiveFilters = Boolean(
    searchQuery || verificationFilter || accountStatusFilter
  );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-midnight-navy">
              Company Directory &amp; Verification
            </h1>
            <Badge variant="secondary">Super Admin</Badge>
          </div>
          <p className="mt-1 text-sm text-secondary-foreground">
            Review registered corporate tenants, verify business credentials,
            and manage account standing.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          leftIcon={<RefreshCw className="h-4 w-4" />}
          onClick={() => void loadCompanies()}
          loading={loading}
        >
          Refresh
        </Button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold text-muted uppercase">
                Matching Companies
              </p>
              <p className="mt-1 text-2xl font-bold text-midnight-navy">
                {loading ? "—" : total}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Building2 className="h-5 w-5" aria-hidden />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold text-muted uppercase">
                Pending (Page)
              </p>
              <p className="mt-1 text-2xl font-bold text-warning-text">
                {loading ? "—" : pendingOnPage}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning/15 text-warning-text">
              <Clock className="h-5 w-5" aria-hidden />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold text-muted uppercase">
                Approved (Page)
              </p>
              <p className="mt-1 text-2xl font-bold text-success-text">
                {loading ? "—" : approvedOnPage}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success/10 text-success-text">
              <CheckCircle2 className="h-5 w-5" aria-hidden />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold text-muted uppercase">
                Suspended / Inactive
              </p>
              <p className="mt-1 text-2xl font-bold text-error-text">
                {loading ? "—" : restrictedOnPage}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-error/10 text-error-text">
              <ShieldAlert className="h-5 w-5" aria-hidden />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-4">
          <form
            onSubmit={handleSearchSubmit}
            className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end"
          >
            <div className="md:col-span-4">
              <SearchInput
                label="Search Companies"
                placeholder="Name, BR number, email, or domain..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>

            <div className="md:col-span-3">
              <Select
                label="Verification"
                options={VERIFICATION_FILTER_OPTIONS}
                value={verificationFilter}
                onChange={(e) => {
                  setVerificationFilter(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="md:col-span-2">
              <Select
                label="Account Status"
                options={ACCOUNT_STATUS_FILTER_OPTIONS}
                value={accountStatusFilter}
                onChange={(e) => {
                  setAccountStatusFilter(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="flex items-center gap-2 md:col-span-3">
              <Button type="submit" variant="primary" fullWidth>
                Search
              </Button>
              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="outline"
                  className="shrink-0 whitespace-nowrap"
                  onClick={handleClearFilters}
                >
                  Reset Filters
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Error State */}
      {error && !loading && (
        <Card>
          <ErrorState
            title="Failed to load companies"
            description={error}
            action={
              <Button
                variant="primary"
                size="sm"
                onClick={() => void loadCompanies()}
              >
                Try Again
              </Button>
            }
          />
        </Card>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <Card>
          <CardContent className="space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!loading && !error && companies.length === 0 && (
        <Card>
          <EmptyState
            title={
              hasActiveFilters
                ? "No companies match your filters"
                : "No companies registered yet"
            }
            description={
              hasActiveFilters
                ? "Try clearing your search or changing status filters."
                : "Registered corporate tenants will appear here once employers submit their company registration."
            }
          />
        </Card>
      )}

      {/* Live Companies Table */}
      {!loading && !error && companies.length > 0 && (
        <div className="space-y-4">
          <Table aria-label="Registered companies table" columns={6}>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>BR No. &amp; Contact</TableHead>
                <TableHead>Industry &amp; Size</TableHead>
                <TableHead>Verification</TableHead>
                <TableHead>Account Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {companies.map((company) => {
                const logoUrl = resolveBrandingAssetUrl(
                  company.profile.logoUrl
                );
                const brandBg = company.profile.brandColor || "#2563EB";
                return (
                  <TableRow
                    key={company.id}
                    className="hover:bg-background/60 transition-colors"
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg text-xs font-bold text-inverse"
                          style={{ backgroundColor: brandBg }}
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
                        <div className="min-w-0">
                          <p className="font-semibold text-midnight-navy">
                            {company.profile.displayName || company.legalName}
                          </p>
                          <p className="text-xs text-muted">
                            {company.legalName} •{" "}
                            {formatDate(company.createdAt)}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <p className="font-mono text-xs font-semibold text-foreground">
                        {company.registrationNumber}
                      </p>
                      <p className="text-xs text-secondary-foreground">
                        {company.businessEmail}
                      </p>
                    </TableCell>

                    <TableCell>
                      <p className="text-xs font-medium text-foreground">
                        {company.profile.industry || "—"}
                      </p>
                      <p className="text-xs text-muted">
                        {company.profile.companySize} employees
                      </p>
                    </TableCell>

                    <TableCell>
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
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant={
                          company.accountStatus === "ACTIVE"
                            ? "information"
                            : "error"
                        }
                      >
                        {company.accountStatus}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-right">
                      <Link href={`/super-admin/companies/${company.id}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                        >
                          Review
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-xs text-secondary-foreground">
              Showing page <strong>{page}</strong> of{" "}
              <strong>{totalPages}</strong> ({total} total companies)
            </p>
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
