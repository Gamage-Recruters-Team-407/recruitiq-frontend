
import Image from "next/image";
import Link from "next/link";
import { JobListing } from "@/features/jobs/components/JobListing";
import { getPublishedJobs } from "@/features/jobs/services/mockJobs";
import motion from "@/features/jobs/components/jobMotion.module.css";

export const metadata = { title: "Find jobs | RecruitIQ" };

export default function JobsPage() {
  return (
    <main className={`mx-auto w-full max-w-7xl px-4 py-4 md:px-8 ${motion.detailsPageEnter}`}>
      <header className="mb-3">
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
            className="h-auto w-38.5"
          />
        </Link>
      </header>

      <JobListing jobs={getPublishedJobs()} />
    </main>
  );
}
