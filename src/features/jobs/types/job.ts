export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  employmentType: "Full-time" | "Part-time" | "Contract" | "Internship";
  category: "IT" | "Marketing" | "Finance" | "Hospitality" | "Design";
  skills: string[];
  description: string;
  status: "published" | "draft" | "closed";
};
