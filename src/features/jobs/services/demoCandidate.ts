// Synthetic examples only. No candidate records, CV analysis or AI service.
type DemoProfile = {
  match: number;
  covered: number;
  matchedRequirements?: readonly string[];
  explanation?: string;
  saved?: boolean;
  application?: "Applied" | "Under review" | "Interview";
};

export const demo: Partial<Record<string, DemoProfile>> = {
  "job-1": { match: 96, covered: 2, application: "Under review", matchedRequirements: ["React", "TypeScript"], explanation: "React and TypeScript" },
  "job-2": { match: 53, covered: 1 },
  "job-3": { match: 81, covered: 1, matchedRequirements: ["SQL"], explanation: "SQL covered, Python needed" },
  "job-4": { match: 44, covered: 1 },
  "job-5": { match: 32, covered: 0 },
  "job-6": { match: 76, covered: 1, matchedRequirements: ["Figma"], explanation: "Figma experience" },
  "job-7": { match: 87, covered: 2, matchedRequirements: ["Node.js", "SQL"], explanation: "Node.js and SQL" },
  "job-8": { match: 62, covered: 1, application: "Interview" },
  "job-9": { match: 58, covered: 1 },
  "job-10": { match: 38, covered: 1 },
};

// Saved Jobs and direct detail links also include the bookmark-only demo.
export const bookmarkProfiles: typeof demo = {
  ...demo,
  "saved-frontend": { match: 84, covered: 2, saved: true },
  "saved-senior": { match: 92, covered: 2, saved: true, application: "Under review" },
  "saved-full-stack": { match: 81, covered: 2, saved: true, application: "Interview" },
  "saved-junior": { match: 76, covered: 1, saved: true },
};

export function demoScore(id: string) {
  return demo[id]?.match ?? 0;
}
