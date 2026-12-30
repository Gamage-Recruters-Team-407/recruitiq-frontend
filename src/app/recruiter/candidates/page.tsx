"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Badge,
  Button,
  Checkbox,
  SearchInput,
  Select,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui";

const candidates = [
  {
    id: "CAN-001",
    name: "Candidate 001",
    role: "Senior Software Engineer",
    skills: ["React", "Node.js", "TypeScript"],
    experience: 5,
    score: 96,
    stage: "Shortlisted",
  },
  {
    id: "CAN-002",
    name: "Candidate 002",
    role: "Full Stack Developer",
    skills: ["React", "Python", "MongoDB"],
    experience: 3,
    score: 88,
    stage: "Screening",
  },
  {
    id: "CAN-003",
    name: "Candidate 003",
    role: "Backend Developer",
    skills: ["Node.js", "Express", "MongoDB"],
    experience: 4,
    score: 78,
    stage: "Applied", 
  },
  {
    id: "CAN-004",
    name: "Candidate 004",
    role: "Software Engineer",
    skills: ["Java", "Spring Boot", "SQL"],
    experience: 2,
    score: 65,
    stage: "Applied",
  },
];

const scoreOptions = [
  { label: "All scores", value: "0" },
  { label: "60% and above", value: "60" },
  { label: "70% and above", value: "70" },
  { label: "80% and above", value: "80" },
  { label: "90% and above", value: "90" },
];

const experienceOptions = [
  { label: "Any experience", value: "0" },
  { label: "1+ years", value: "1" },
  { label: "2+ years", value: "2" },
  { label: "3+ years", value: "3" },
  { label: "5+ years", value: "5" },
];

const stageOptions = [
  { label: "All stages", value: "All" },
  { label: "Applied", value: "Applied" },
  { label: "Screening", value: "Screening" },
  { label: "Shortlisted", value: "Shortlisted" },
];

export default function Page() {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [minScore, setMinScore] = useState("0");
  const [minExperience, setMinExperience] = useState("0");
  const [stage, setStage] = useState("All");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filteredCandidates = useMemo(() => {
    const query = search.toLowerCase().trim();

    return candidates.filter((candidate) => {
      const matchesSearch =
        candidate.id.toLowerCase().includes(query) ||
        candidate.name.toLowerCase().includes(query) ||
        candidate.role.toLowerCase().includes(query) ||
        candidate.skills.some((skill) =>
          skill.toLowerCase().includes(query)
        );

      const matchesScore = candidate.score >= Number(minScore);

      const matchesExperience =
        candidate.experience >= Number(minExperience);

      const matchesStage =
        stage === "All" || candidate.stage === stage;

      return (
        matchesSearch &&
        matchesScore &&
        matchesExperience &&
        matchesStage
      );
    });
  }, [search, minScore, minExperience, stage]);

  function clearFilters() {
    setSearch("");
    setMinScore("0");
    setMinExperience("0");
    setStage("All");
  }

  function toggleCandidate(id: string) {
    setSelectedIds((previous) => {
      if (previous.includes(id)) {
        return previous.filter((candidateId) => candidateId !== id);
      }

      if (previous.length >= 5) {
        return previous;
      }

      return [...previous, id];
    });
  }

  function getScoreVariant(score: number) {
    if (score >= 85) return "success";
    if (score >= 70) return "warning";
    return "error";
  }

  function compareCandidates() {
    if (selectedIds.length < 2 || selectedIds.length > 5) return;

    router.push(
      `/recruiter/comparisons?candidateIds=${selectedIds.join(",")}`
    );
  }

  return (
    <main className="min-h-screen space-y-6 p-6 md:p-8">
      {/* Page heading */}
      <header className="space-y-2">
        <p className="text-sm font-medium text-primary">
          RecruitIQ / Recruitment
        </p>

        <h1 className="text-3xl font-bold">
          Candidate Search
        </h1>

        <p className="text-sm text-secondary-foreground">
          Search, filter and discover candidates for your job openings.
        </p>
      </header>

      {/* Search and filters */}
      <section className="space-y-5 rounded-xl border border-border bg-surface p-5">
        <div>
          <h2 className="text-lg font-semibold">
            Search Candidates
          </h2>

          <p className="mt-1 text-sm text-secondary-foreground">
            Find candidates using keywords and recruitment filters.
          </p>
        </div>

        <SearchInput
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by candidate ID, name, role or skill..."
          aria-label="Search candidates"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Select
            label="Minimum Match Score"
            value={minScore}
            onChange={(event) => setMinScore(event.target.value)}
            options={scoreOptions}
          />

          <Select
            label="Minimum Experience"
            value={minExperience}
            onChange={(event) => setMinExperience(event.target.value)}
            options={experienceOptions}
          />

          <Select
            label="Pipeline Stage"
            value={stage}
            onChange={(event) => setStage(event.target.value)}
            options={stageOptions}
          />
        </div>

        <div>
          <Button variant="outline" onClick={clearFilters}>
            Clear Filters
          </Button>
        </div>
      </section>

      {/* Candidate results */}
      <section className="space-y-4 rounded-xl border border-border bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">
              Candidate Results
            </h2>

            <p className="mt-1 text-sm text-secondary-foreground">
              Candidates matching your search criteria.
            </p>
          </div>

          <Badge variant="information">
            {filteredCandidates.length} Candidates
          </Badge>
        </div>

        {/* Comparison selection */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface-secondary p-3">
          <div>
            <p className="text-sm font-semibold">
              {selectedIds.length} candidates selected
            </p>

            <p className="text-xs text-secondary-foreground">
              Select between 2 and 5 candidates to compare.
            </p>
          </div>

          <Button
            disabled={selectedIds.length < 2 || selectedIds.length > 5}
            onClick={compareCandidates}
          >
            Compare Selected
          </Button>
        </div>

        <Table
          aria-label="Candidate search results"
          columns={6}
          empty={filteredCandidates.length === 0}
          emptyMessage="No candidates found. Try changing your filters."
        >
          <TableHeader>
            <TableRow>
              <TableHead>
                Select
              </TableHead>

              <TableHead>
                Candidate
              </TableHead>

              <TableHead>
                Skills
              </TableHead>

              <TableHead>
                Experience
              </TableHead>

              <TableHead>
                Match Score
              </TableHead>

              <TableHead>
                Stage
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredCandidates.map((candidate) => {
              const isSelected = selectedIds.includes(candidate.id);

              return (
                <TableRow key={candidate.id}>
                  <TableCell>
                    <Checkbox
                      checked={isSelected}
                      onChange={() => toggleCandidate(candidate.id)}
                      disabled={!isSelected && selectedIds.length >= 5}
                      aria-label={`Select ${candidate.name}`}
                    />
                  </TableCell>

                  <TableCell>
                    <div className="space-y-1">
                      <p className="font-semibold">
                        {candidate.name}
                      </p>

                      <p className="text-xs text-secondary-foreground">
                        {candidate.id}
                      </p>

                      <p className="text-xs text-secondary-foreground">
                        {candidate.role}
                      </p>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex max-w-xs flex-wrap gap-1.5">
                      {candidate.skills.map((skill) => (
                        <Badge key={skill} variant="neutral">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>

                  <TableCell>
                    {candidate.experience} years
                  </TableCell>

                  <TableCell>
                    <Badge variant={getScoreVariant(candidate.score)}>
                      {candidate.score}%
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <Badge variant="information">
                      {candidate.stage}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </section>
    </main>
  );
}