import type { Job } from "../types/job";

// Fictional listings for the public job search.
const jobs: Job[] = [
  {
    id: "job-1",
    title: "Frontend Engineer",
    company: "Lumofern Labs",
    location: "Colombo",
    employmentType: "Full-time",
    category: "IT",
    skills: ["React", "TypeScript", "CSS"],
    description: "Build accessible booking screens and improve checkout performance on mobile devices.",
    status: "published",
  },
  {
    id: "job-2",
    title: "Marketing Coordinator",
    company: "Kiteberry Studio",
    location: "Kandy",
    employmentType: "Part-time",
    category: "Marketing",
    skills: ["Copywriting", "SEO", "Analytics"],
    description: "Plan weekly campaigns for local retailers and track which stories bring customers back.",
    status: "published",
  },
  {
    id: "job-3",
    title: "Data Analyst",
    company: "Tidequill Systems",
    location: "Remote",
    employmentType: "Contract",
    category: "IT",
    skills: ["SQL", "Python", "Power BI"],
    description: "Turn delivery records into dashboards that help dispatchers spot delays.",
    status: "published",
  },
  {
    id: "job-4",
    title: "Finance Assistant",
    company: "Finchvale Ledger",
    location: "Colombo",
    employmentType: "Full-time",
    category: "Finance",
    skills: ["Excel", "Bookkeeping", "Reporting"],
    description: "Reconcile supplier invoices and prepare monthly expense reports for branch managers.",
    status: "published",
  },
  {
    id: "job-5",
    title: "Guest Relations Officer",
    company: "Palmwisp Retreats",
    location: "Galle",
    employmentType: "Full-time",
    category: "Hospitality",
    skills: ["Customer service", "Reservations"],
    description: "Coordinate arrivals, arrange excursions and resolve guest requests at a coastal hotel.",
    status: "published",
  },
  {
    id: "job-6",
    title: "UX Design Intern",
    company: "Lumofern Labs",
    location: "Remote",
    employmentType: "Internship",
    category: "Design",
    skills: ["Figma", "Prototyping", "User research"],
    description: "Test booking prototypes with travellers and document improvements for the design team.",
    status: "published",
  },
  {
    id: "job-7",
    title: "Backend Engineer",
    company: "Tidequill Systems",
    location: "Colombo",
    employmentType: "Full-time",
    category: "IT",
    skills: ["Node.js", "TypeScript", "SQL"],
    description: "Develop shipment tracking APIs and improve reliability during peak delivery hours.",
    status: "published",
  },
  {
    id: "job-8",
    title: "Visual Designer",
    company: "Kiteberry Studio",
    location: "Kandy",
    employmentType: "Contract",
    category: "Design",
    skills: ["Illustrator", "Figma", "Typography"],
    description: "Create packaging and digital launch materials for independent food brands.",
    status: "published",
  },
  {
    id: "job-9",
    title: "Content Writer",
    company: "Palmwisp Retreats",
    location: "Remote",
    employmentType: "Part-time",
    category: "Marketing",
    skills: ["Writing", "SEO", "Editing"],
    description: "Interview local guides and write practical itineraries for visitors to Sri Lanka.",
    status: "published",
  },
  {
    id: "job-10",
    title: "Accounts Intern",
    company: "Finchvale Ledger",
    location: "Galle",
    employmentType: "Internship",
    category: "Finance",
    skills: ["Excel", "Data entry"],
    description: "Check receipts against purchase orders and flag discrepancies for review.",
    status: "published",
  },
];

export function getPublishedJobs() {
  return jobs.filter((job) => job.status === "published");
}

export function getPublishedJobById(id: string, source: readonly Job[] = jobs) {
  if (!id.trim()) return undefined;

  return source.find((job) => job.id === id && job.status === "published");
}
