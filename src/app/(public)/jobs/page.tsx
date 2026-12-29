
import Image from "next/image";
import Link from "next/link";
import { JobListing } from "@/features/jobs/components/JobListing";
import { getPublishedJobs } from "@/features/jobs/services/mockJobs";

export const metadata = { title: "Find jobs | RecruitIQ" };

export default function JobsPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <header className="mb-6 space-y-3">
        <Link
          href="/"
          aria-label="RecruitIQ home"
          className="rq-focus inline-block rounded-sm"
        >
          <Image
            src="/recruitiq-logo.png"
            alt=""
            width={2172}
            height={724}
            sizes="154px"
            className="h-auto w-[154px]"
          />
        </Link>

        <h1 className="type-page-title">Find jobs in Sri Lanka</h1>
      </header>

      <JobListing jobs={getPublishedJobs()} />
    </main>
  );
}
