import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Skeleton } from "@/components/ui";
import { JobDetails } from "@/features/jobs/components/JobDetails";
import { getPublishedJobById, getPublishedJobs } from "@/features/jobs/services/mockJobs";
import { similarJobs } from "@/features/jobs/utils/jobDetails";

export function generateStaticParams() {
  return getPublishedJobs().map(({ id }) => ({ id }));
}

export default function Page({ params }: PageProps<"/jobs/[id]">) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-7xl space-y-4 px-4 py-8 md:px-8">
          <p role="status" className="type-body-sm">Loading job details…</p>
          <Skeleton className="h-44" />
          <Skeleton className="h-24" />
        </main>
      }
    >
      <JobDetailsContent params={params} />
    </Suspense>
  );
}

async function JobDetailsContent({ params }: Pick<PageProps<"/jobs/[id]">, "params">) {
  const { id } = await params;
  const job = getPublishedJobById(id);
  if (!job) notFound();

  // Candidate skills and screening questions will be supplied by approved data adapters.
  return <JobDetails key={job.id} job={job} related={similarJobs(job, getPublishedJobs())} />;
}
