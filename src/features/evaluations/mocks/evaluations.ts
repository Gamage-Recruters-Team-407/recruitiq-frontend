import type { CandidateEvaluation } from "../types";

/**
 * SRS-aligned CandidateEvaluation fixtures covering every Phase 1 scenario:
 * 1. eval-c1042          — SRS worked example (#C-1042, 84.6%, Strong Fit, blind mode ON)
 * 2. eval-normal-unmasked — Unmasked post-Shortlisted candidate with an existing human override
 * 3. eval-blind-strict   — Strict blind mode with academic_masked = true (zero PII)
 * 4. eval-low-confidence — Low confidence (0.62) with Human Deep-Review banner (rank unchanged)
 * 5. eval-sparse-cv      — Sparse CV with NOT_EVIDENCED_IN_CV & KEYWORD_ONLY skills
 * 6. eval-fallback       — FALLBACK_COMPLETED (narrative unavailable, DEV-15 score + CV preview kept)
 * 7. eval-outdated       — OUTDATED_BENCHMARK (evaluated on req v2 while job is on req v3)
 * 8. eval-locked         — Locked after final hiring decision (§12.7)
 */
export const MOCK_EVALUATIONS: Record<string, CandidateEvaluation> = {
  "eval-c1042": {
    evaluation_id: "eval-c1042",
    tenant_id: "tenant-acme-001",
    application_id: "app-c1042",
    job_id: "job-bi-analyst",
    job_title: "Senior BI & Data Analyst",
    match_id: "match-c1042-v3",
    gap_report_id: "gap-c1042-v3",

    candidate_label: "Candidate #C-1042",
    academic_masked: false,
    pipeline_stage: "Screening",
    unmask_stage: "Shortlisted",

    cv_snapshot_id: "cv_snap_8f21a",
    requirement_version: 3,
    scoring_policy_version: "policy-v2.1",
    evaluation_version: 3,
    prompt_model_version: "eval-llm-v1.4",
    prompt_hash: "sha256:9b41c0a7e2f8",
    reranker_version: "bge-reranker-v2-m3@1.0",
    schema_version: "1.0.0",

    status: "COMPLETED",
    rank_position: 1,
    composite_compatibility_score: 84.6,
    match_tier: "STRONG_FIT",
    rank_components_json: {
      dev15_composite_score: 84.6,
      mandatory_coverage_ratio: 1.0,
      proficiency_adjustment: 0,
      reranker_score: 0.92,
      penalty_cap_applied: false,
      penalty_cap_value: null,
      tie_break_keys: ["84.60", "6/6", "82.00", "0.920", "app-c1042"],
    },

    executive_summary:
      "The candidate demonstrates 7 years of BI and analytics experience, including 4 years leading enterprise Power BI reporting for a multi-region retail group. They have architected SQL star-schema data models serving over 300 internal stakeholders and reduced dashboard refresh latency by 45%. They hold a current Microsoft PL-300 certification and a BSc in Statistics. Evidence of Python-based forecasting is limited to one recent project and warrants brief verification during interviews.",

    dimension_scores_json: [
      {
        dimension: "CORE_TECHNICAL_COMPETENCE",
        label: "Core Technical Competence",
        score: 88,
        scale: "0_100",
        explanation:
          "Strong SQL data modeling and production Power BI governance backed by quantified delivery.",
        evidence_refs: [
          {
            evidence_id: "ev-c1042-1",
            cv_snapshot_id: "cv_snap_8f21a",
            cv_section: "Work Experience",
            source_label: "CV snapshot cv_snap_8f21a · Work Experience · Lead BI Analyst (2022–2026)",
            verbatim_snippet:
              "Architected enterprise SQL star-schema models and migrated 42 legacy reports to Power BI, cutting refresh latency by 45% for 300+ users.",
            job_criterion: "Mandatory: Power BI & SQL (Advanced)",
            match_type: "EXACT",
          },
        ],
      },
      {
        dimension: "PRACTICAL_EXPERIENCE_DEPTH",
        label: "Practical Experience Depth",
        score: 85,
        scale: "0_100",
        explanation:
          "Seven years of continuous hands-on analytics delivery with clear ownership of production pipelines.",
        evidence_refs: [
          {
            evidence_id: "ev-c1042-2",
            cv_snapshot_id: "cv_snap_8f21a",
            cv_section: "Work Experience",
            source_label: "CV snapshot cv_snap_8f21a · Work Experience · BI Analyst (2019–2022)",
            verbatim_snippet:
              "Built automated weekly inventory and margin dashboards used by regional directors across 18 retail stores.",
            job_criterion: "Mandatory: 5+ years BI analytics",
            match_type: "SEMANTIC",
          },
        ],
      },
      {
        dimension: "SENIORITY_LEADERSHIP_FIT",
        label: "Seniority & Leadership Fit",
        score: 78,
        scale: "0_100",
        explanation:
          "Mentored 3 junior analysts and owned stakeholder sign-off; formal line-management scope is not explicitly stated.",
        evidence_refs: [
          {
            evidence_id: "ev-c1042-3",
            cv_snapshot_id: "cv_snap_8f21a",
            cv_section: "Work Experience",
            source_label: "CV snapshot cv_snap_8f21a · Work Experience · Lead BI Analyst (2022–2026)",
            verbatim_snippet:
              "Mentored 3 junior BI analysts and established DAX code-review standards across the analytics guild.",
            job_criterion: "Preferred: Mentoring / technical leadership",
            match_type: "EXACT",
          },
        ],
      },
      {
        dimension: "DOMAIN_INDUSTRY_ALIGNMENT",
        label: "Domain / Industry Alignment",
        score: 82,
        scale: "0_100",
        explanation:
          "Direct experience with retail demand, inventory turnover, and revenue KPIs aligned with the requisition domain.",
        evidence_refs: [
          {
            evidence_id: "ev-c1042-2",
            cv_snapshot_id: "cv_snap_8f21a",
            cv_section: "Work Experience",
            source_label: "CV snapshot cv_snap_8f21a · Work Experience · BI Analyst (2019–2022)",
            verbatim_snippet:
              "Built automated weekly inventory and margin dashboards used by regional directors across 18 retail stores.",
            job_criterion: "Domain: Commercial / Retail BI",
            match_type: "SEMANTIC",
          },
        ],
      },
      {
        dimension: "ACADEMIC_CERTIFICATION_READINESS",
        label: "Academic & Certification Readiness",
        score: 74,
        scale: "0_100",
        explanation:
          "Holds a relevant BSc in Statistics and an active Microsoft PL-300 Power BI Data Analyst certification.",
        evidence_refs: [
          {
            evidence_id: "ev-c1042-4",
            cv_snapshot_id: "cv_snap_8f21a",
            cv_section: "Certifications",
            source_label: "CV snapshot cv_snap_8f21a · Certifications",
            verbatim_snippet:
              "Microsoft Certified: Power BI Data Analyst Associate (PL-300), renewed 2025.",
            job_criterion: "Preferred: BI certification",
            match_type: "EXACT",
          },
        ],
      },
      {
        dimension: "CAREER_PROGRESSION_CONSISTENCY",
        label: "Career Progression Consistency",
        score: 80,
        scale: "0_100",
        explanation:
          "Steady progression from Junior Analyst to BI Analyst to Lead BI Analyst over 7 years.",
        evidence_refs: [
          {
            evidence_id: "ev-c1042-1",
            cv_snapshot_id: "cv_snap_8f21a",
            cv_section: "Work Experience",
            source_label: "CV snapshot cv_snap_8f21a · Work Experience",
            verbatim_snippet:
              "Lead BI Analyst (2022–2026) -> BI Analyst (2019–2022) -> Junior Data Analyst (2018–2019).",
            job_criterion: "Career trajectory consistency",
            match_type: "INFERRED",
          },
        ],
      },
    ],

    strengths_json: [
      {
        id: "str-1",
        text: "Led enterprise migration of 42 legacy reports to Power BI with a 45% reduction in refresh latency.",
        evidence_refs: [
          {
            evidence_id: "ev-c1042-1",
            cv_snapshot_id: "cv_snap_8f21a",
            cv_section: "Work Experience",
            source_label: "CV snapshot cv_snap_8f21a · Work Experience · Lead BI Analyst",
            verbatim_snippet:
              "Architected enterprise SQL star-schema models and migrated 42 legacy reports to Power BI, cutting refresh latency by 45% for 300+ users.",
            job_criterion: "Mandatory: Power BI (Advanced)",
            match_type: "EXACT",
          },
        ],
      },
      {
        id: "str-2",
        text: "Demonstrated SQL dimensional modeling and query optimization at production scale.",
        evidence_refs: [
          {
            evidence_id: "ev-c1042-1",
            cv_snapshot_id: "cv_snap_8f21a",
            cv_section: "Work Experience",
            source_label: "CV snapshot cv_snap_8f21a · Work Experience · Lead BI Analyst",
            verbatim_snippet:
              "Architected enterprise SQL star-schema models and migrated 42 legacy reports to Power BI, cutting refresh latency by 45% for 300+ users.",
            job_criterion: "Mandatory: SQL (Advanced)",
            match_type: "EXACT",
          },
        ],
      },
      {
        id: "str-3",
        text: "Mentored 3 junior analysts and introduced DAX review standards.",
        evidence_refs: [
          {
            evidence_id: "ev-c1042-3",
            cv_snapshot_id: "cv_snap_8f21a",
            cv_section: "Work Experience",
            source_label: "CV snapshot cv_snap_8f21a · Work Experience · Lead BI Analyst",
            verbatim_snippet:
              "Mentored 3 junior BI analysts and established DAX code-review standards across the analytics guild.",
            job_criterion: "Preferred: Technical leadership",
            match_type: "EXACT",
          },
        ],
      },
      {
        id: "str-4",
        text: "Active Microsoft PL-300 certification aligned with the core BI stack.",
        evidence_refs: [
          {
            evidence_id: "ev-c1042-4",
            cv_snapshot_id: "cv_snap_8f21a",
            cv_section: "Certifications",
            source_label: "CV snapshot cv_snap_8f21a · Certifications",
            verbatim_snippet:
              "Microsoft Certified: Power BI Data Analyst Associate (PL-300), renewed 2025.",
            job_criterion: "Preferred: BI certification",
            match_type: "EXACT",
          },
        ],
      },
    ],

    risks_and_flags_json: {
      risks: [
        {
          id: "risk-1",
          text: "Python forecasting experience is evidenced in only one recent project; production automation depth is not demonstrated in the supplied CV.",
          evidence_refs: [
            {
              evidence_id: "ev-c1042-5",
              cv_snapshot_id: "cv_snap_8f21a",
              cv_section: "Projects",
              source_label: "CV snapshot cv_snap_8f21a · Projects",
              verbatim_snippet:
                "Prototyped a seasonal demand forecast notebook in Python (pandas, statsmodels) for Q4 planning.",
              job_criterion: "Preferred: Python (Intermediate)",
              match_type: "SEMANTIC",
            },
          ],
        },
      ],
      verification_flags: [
        {
          id: "flag-1",
          category: "UNCONTEXTUALIZED_SKILL",
          text: "'Tableau' appears in the skills summary without an associated project or role description.",
          evidence_refs: [
            {
              evidence_id: "ev-c1042-6",
              cv_snapshot_id: "cv_snap_8f21a",
              cv_section: "Skills",
              source_label: "CV snapshot cv_snap_8f21a · Skills",
              verbatim_snippet: "Tools: Power BI, SQL Server, DAX, Python, Tableau, Excel",
              job_criterion: "Preferred: Secondary BI tooling",
              match_type: "EXACT",
            },
          ],
        },
      ],
    },

    proficiency_inferences_json: [
      {
        skill_id: "skill-sql",
        skill_name: "SQL",
        target_level: "ADVANCED_PROFICIENT",
        inferred_level: "EXPERT_LEAD",
        recency_tag: "RECENT_2Y",
        evidence_status: "EVIDENCED",
        justification:
          "7 years continuous use; architected enterprise star-schema models and cut query latency by 45% in current role.",
        confidence: "HIGH",
        evidence_refs: [
          {
            evidence_id: "ev-c1042-1",
            cv_snapshot_id: "cv_snap_8f21a",
            cv_section: "Work Experience",
            source_label: "CV snapshot cv_snap_8f21a · Work Experience",
            verbatim_snippet:
              "Architected enterprise SQL star-schema models and migrated 42 legacy reports to Power BI.",
            job_criterion: "Mandatory: SQL (Advanced)",
            match_type: "EXACT",
          },
        ],
      },
      {
        skill_id: "skill-powerbi",
        skill_name: "Power BI",
        target_level: "ADVANCED_PROFICIENT",
        inferred_level: "ADVANCED_PROFICIENT",
        recency_tag: "RECENT_2Y",
        evidence_status: "EVIDENCED",
        justification:
          "4 years leading enterprise Power BI delivery, DAX governance, and active PL-300 certification.",
        confidence: "HIGH",
        evidence_refs: [
          {
            evidence_id: "ev-c1042-4",
            cv_snapshot_id: "cv_snap_8f21a",
            cv_section: "Certifications",
            source_label: "CV snapshot cv_snap_8f21a · Certifications",
            verbatim_snippet:
              "Microsoft Certified: Power BI Data Analyst Associate (PL-300), renewed 2025.",
            job_criterion: "Mandatory: Power BI (Advanced)",
            match_type: "EXACT",
          },
        ],
      },
      {
        skill_id: "skill-python",
        skill_name: "Python",
        target_level: "INTERMEDIATE_WORKING",
        inferred_level: "BEGINNER_FAMILIAR",
        recency_tag: "RECENT_2Y",
        evidence_status: "WEAK_EVIDENCE",
        justification:
          "Single prototype forecasting notebook mentioned without production deployment metrics.",
        confidence: "LOW",
        evidence_refs: [
          {
            evidence_id: "ev-c1042-5",
            cv_snapshot_id: "cv_snap_8f21a",
            cv_section: "Projects",
            source_label: "CV snapshot cv_snap_8f21a · Projects",
            verbatim_snippet:
              "Prototyped a seasonal demand forecast notebook in Python (pandas, statsmodels) for Q4 planning.",
            job_criterion: "Preferred: Python (Intermediate)",
            match_type: "SEMANTIC",
          },
        ],
      },
      {
        skill_id: "skill-tableau",
        skill_name: "Tableau",
        target_level: "INTERMEDIATE_WORKING",
        inferred_level: null,
        recency_tag: "UNKNOWN",
        evidence_status: "KEYWORD_ONLY",
        justification:
          "Listed only as a bare keyword in the skills section; insufficient project context to infer proficiency.",
        confidence: "LOW",
        evidence_refs: [],
      },
      {
        skill_id: "skill-adf",
        skill_name: "Azure Data Factory",
        target_level: "INTERMEDIATE_WORKING",
        inferred_level: null,
        recency_tag: "UNKNOWN",
        evidence_status: "NOT_EVIDENCED_IN_CV",
        justification:
          "Not evidenced in the supplied CV snapshot; verify during interview rather than treating as confirmed missing.",
        confidence: "LOW",
        evidence_refs: [],
      },
    ],

    suggested_questions_json: [
      {
        id: "q-c1042-1",
        question:
          "Walk us through how you reduced Power BI refresh latency by 45% during the 42-report migration.",
        target_skill: "Power BI & SQL Optimization",
        rationale:
          "Verifies personal ownership and depth behind the highest-impact quantified claim on the CV.",
        strong_answer_indicators: [
          "Explains query folding, incremental refresh, or composite model trade-offs",
          "Describes how bottlenecks were profiled using DAX Studio or Performance Analyzer",
          "Quantifies before/after refresh windows and governance safeguards",
        ],
        status: "ADOPTED",
        edited_text: null,
        updated_at: "2026-12-27T09:15:00.000Z",
      },
      {
        id: "q-c1042-2",
        question:
          "How would you take your Q4 Python forecasting prototype into a scheduled, monitored production pipeline?",
        target_skill: "Python",
        rationale:
          "Probes practical depth beyond notebook prototyping where CV evidence is limited.",
        strong_answer_indicators: [
          "Covers data validation, error handling, and reproducible environments",
          "Discusses orchestration, backtesting, and model drift monitoring",
        ],
        status: "SUGGESTED",
        edited_text: null,
        updated_at: null,
      },
      {
        id: "q-c1042-3",
        question:
          "Have you worked with cloud ETL orchestration tools such as Azure Data Factory or equivalent pipelines?",
        target_skill: "Azure Data Factory",
        rationale:
          "Clarifies a skill marked NOT_EVIDENCED_IN_CV to avoid penalizing transferable ETL experience.",
        strong_answer_indicators: [
          "Demonstrates transferable ETL orchestration concepts (dependencies, retries, incremental loads)",
          "Identifies concrete steps to ramp up on Azure Data Factory",
        ],
        status: "SUGGESTED",
        edited_text: null,
        updated_at: null,
      },
      {
        id: "q-c1042-4",
        question:
          "Describe a time you resolved conflicting KPI definitions across retail stakeholders.",
        target_skill: "Stakeholder Alignment",
        rationale:
          "Assesses senior-level ownership across cross-functional business teams.",
        strong_answer_indicators: [
          "Establishes a single certified semantic model and metric glossary",
          "Shows structured trade-off negotiation with business owners",
        ],
        status: "SUGGESTED",
        edited_text: null,
        updated_at: null,
      },
    ],

    evaluation_confidence: 0.91,
    confidence_band: "HIGH",
    low_confidence_alert_flag: false,
    confidence_reasons: [
      "Complete structured CV parse (98% field coverage)",
      "High canonical skill-taxonomy match rate",
      "Consistent verbatim project evidence across roles",
    ],

    blind_mode_applied: true,
    blind_policy_version: "blind-v1.0",

    human_override_flag: false,
    latest_override: null,
    locked_at: null,
    created_at: "2026-12-26T10:42:00.000Z",
  },

  "eval-normal-unmasked": {
    evaluation_id: "eval-normal-unmasked",
    tenant_id: "tenant-acme-001",
    application_id: "app-unmasked-01",
    job_id: "job-frontend-eng",
    job_title: "Senior Frontend Engineer (Next.js)",
    match_id: "match-unmasked-01",
    gap_report_id: "gap-unmasked-01",

    candidate_label: "Candidate #A-8492",
    full_name: "Nimal Perera",
    email: "nimal.perera@example.com",
    phone: "+94 77 555 0142",
    institution: "University of Moratuwa",
    graduation_year: 2019,
    academic_masked: false,
    pipeline_stage: "Shortlisted",
    unmask_stage: "Shortlisted",

    cv_snapshot_id: "cv_snap_1120b",
    requirement_version: 2,
    scoring_policy_version: "policy-v2.0",
    evaluation_version: 2,
    prompt_model_version: "eval-llm-v1.4",
    prompt_hash: "sha256:9b41c0a7e2f8",
    reranker_version: "bge-reranker-v2-m3@1.0",
    schema_version: "1.0.0",

    status: "COMPLETED",
    rank_position: 1,
    composite_compatibility_score: 81.2,
    match_tier: "STRONG_FIT",
    rank_components_json: {
      dev15_composite_score: 81.2,
      mandatory_coverage_ratio: 0.83,
      proficiency_adjustment: 0,
      reranker_score: 0.88,
      penalty_cap_applied: false,
      penalty_cap_value: null,
      tie_break_keys: ["81.20", "5/6", "80.00", "0.880", "app-unmasked-01"],
    },

    executive_summary:
      "The candidate brings 6 years of React and TypeScript engineering experience across high-traffic web applications. They have led design-system adoption and Core Web Vitals optimization in Next.js App Router projects. Their public engineering portfolio demonstrates strong accessibility and testing discipline.",

    dimension_scores_json: [
      {
        dimension: "CORE_TECHNICAL_COMPETENCE",
        label: "Core Technical Competence",
        score: 86,
        scale: "0_100",
        explanation: "Deep React, Next.js, and TypeScript mastery evidenced across three production products.",
        evidence_refs: [],
      },
      {
        dimension: "PRACTICAL_EXPERIENCE_DEPTH",
        label: "Practical Experience Depth",
        score: 82,
        scale: "0_100",
        explanation: "6 years of production frontend ownership including performance profiling.",
        evidence_refs: [],
      },
      {
        dimension: "SENIORITY_LEADERSHIP_FIT",
        label: "Seniority & Leadership Fit",
        score: 80,
        scale: "0_100",
        explanation: "Led frontend architecture reviews for a 5-engineer squad.",
        evidence_refs: [],
      },
      {
        dimension: "DOMAIN_INDUSTRY_ALIGNMENT",
        label: "Domain / Industry Alignment",
        score: 76,
        scale: "0_100",
        explanation: "Enterprise B2B SaaS workflow experience translates cleanly to HR tech.",
        evidence_refs: [],
      },
      {
        dimension: "ACADEMIC_CERTIFICATION_READINESS",
        label: "Academic & Certification Readiness",
        score: 84,
        scale: "0_100",
        explanation: "BSc Eng (Hons) in Computer Science & Engineering.",
        evidence_refs: [],
      },
      {
        dimension: "CAREER_PROGRESSION_CONSISTENCY",
        label: "Career Progression Consistency",
        score: 79,
        scale: "0_100",
        explanation: "Consistent growth from Software Engineer to Senior Frontend Engineer.",
        evidence_refs: [],
      },
    ],

    strengths_json: [
      {
        id: "str-u1",
        text: "Improved Largest Contentful Paint by 38% across a multi-tenant Next.js portal.",
        evidence_refs: [],
      },
    ],
    risks_and_flags_json: {
      risks: [],
      verification_flags: [],
    },
    proficiency_inferences_json: [
      {
        skill_id: "skill-nextjs",
        skill_name: "Next.js",
        target_level: "ADVANCED_PROFICIENT",
        inferred_level: "ADVANCED_PROFICIENT",
        recency_tag: "RECENT_2Y",
        evidence_status: "EVIDENCED",
        justification: "3 years shipping Next.js App Router applications in production.",
        confidence: "HIGH",
        evidence_refs: [],
      },
    ],
    suggested_questions_json: [
      {
        id: "q-u1",
        question: "How do you decide between Server Components and Client Components in data-heavy dashboards?",
        target_skill: "Next.js",
        rationale: "Validates architectural judgment for complex SaaS tables.",
        strong_answer_indicators: [
          "Minimizes client bundle size and keeps sensitive data server-side",
          "Balances streaming, URL state, and interactive client islands",
        ],
        status: "SUGGESTED",
        edited_text: null,
        updated_at: null,
      },
    ],

    evaluation_confidence: 0.88,
    confidence_band: "HIGH",
    low_confidence_alert_flag: false,
    confidence_reasons: ["Complete CV parse", "High taxonomy coverage"],

    blind_mode_applied: false,
    blind_policy_version: "blind-v1.0",

    human_override_flag: true,
    latest_override: {
      override_id: "ovr-001",
      override_rating: "STRONG_FIT",
      reason_code: "PORTFOLIO_STRONGER_THAN_CV",
      reason_label: "Portfolio/GitHub stronger than CV",
      commentary:
        "Reviewed open-source Next.js component library; accessibility and testing quality exceed CV summary.",
      overridden_by: "usr-hm-01",
      overridden_by_name: "Kasun Silva",
      actor_role: "HIRING_MANAGER",
      overridden_at: "2026-12-27T14:05:00.000Z",
      audit_log_id: "aud-99210",
    },
    locked_at: null,
    created_at: "2026-12-26T11:20:00.000Z",
  },

  "eval-blind-strict": {
    evaluation_id: "eval-blind-strict",
    tenant_id: "tenant-acme-001",
    application_id: "app-blind-01",
    job_id: "job-bi-analyst",
    job_title: "Senior BI & Data Analyst",
    match_id: "match-blind-01",
    gap_report_id: "gap-blind-01",

    // Strictly NO full_name, email, phone, institution, or graduation_year in payload
    candidate_label: "Candidate #A-8492",
    academic_masked: true,
    pipeline_stage: "Screening",
    unmask_stage: "Shortlisted",

    cv_snapshot_id: "cv_snap_4410c",
    requirement_version: 3,
    scoring_policy_version: "policy-v2.1",
    evaluation_version: 1,
    prompt_model_version: "eval-llm-v1.4",
    prompt_hash: "sha256:9b41c0a7e2f8",
    reranker_version: "bge-reranker-v2-m3@1.0",
    schema_version: "1.0.0",

    status: "COMPLETED",
    rank_position: 2,
    composite_compatibility_score: 81.2,
    match_tier: "STRONG_FIT",
    rank_components_json: {
      dev15_composite_score: 81.2,
      mandatory_coverage_ratio: 0.83,
      proficiency_adjustment: 0,
      reranker_score: 0.87,
      penalty_cap_applied: false,
      penalty_cap_value: null,
      tie_break_keys: ["81.20", "5/6", "79.00", "0.870", "app-blind-01"],
    },

    executive_summary:
      "The candidate has 6 years of analytics engineering experience with strong SQL and Power BI delivery. They have built automated reporting pipelines for finance and supply-chain teams. Their academic institution and graduation year are masked under tenant blind-screening policy.",

    dimension_scores_json: [
      {
        dimension: "CORE_TECHNICAL_COMPETENCE",
        label: "Core Technical Competence",
        score: 84,
        scale: "0_100",
        explanation: "Solid SQL and BI modeling verified across multiple production initiatives.",
        evidence_refs: [],
      },
      {
        dimension: "PRACTICAL_EXPERIENCE_DEPTH",
        label: "Practical Experience Depth",
        score: 81,
        scale: "0_100",
        explanation: "6 years of applied BI delivery with measurable business impact.",
        evidence_refs: [],
      },
      {
        dimension: "SENIORITY_LEADERSHIP_FIT",
        label: "Seniority & Leadership Fit",
        score: 77,
        scale: "0_100",
        explanation: "Led cross-team reporting migrations.",
        evidence_refs: [],
      },
      {
        dimension: "DOMAIN_INDUSTRY_ALIGNMENT",
        label: "Domain / Industry Alignment",
        score: 80,
        scale: "0_100",
        explanation: "Finance and supply-chain KPI alignment.",
        evidence_refs: [],
      },
      {
        dimension: "ACADEMIC_CERTIFICATION_READINESS",
        label: "Academic & Certification Readiness",
        score: 75,
        scale: "0_100",
        explanation: "Relevant quantitative degree (institution and graduation year hidden by policy).",
        evidence_refs: [],
      },
      {
        dimension: "CAREER_PROGRESSION_CONSISTENCY",
        label: "Career Progression Consistency",
        score: 82,
        scale: "0_100",
        explanation: "Steady progression into senior analytics responsibilities.",
        evidence_refs: [],
      },
    ],

    strengths_json: [
      {
        id: "str-b1",
        text: "Delivered automated supply-chain KPI reporting across 12 business units.",
        evidence_refs: [],
      },
    ],
    risks_and_flags_json: {
      risks: [],
      verification_flags: [],
    },
    proficiency_inferences_json: [],
    suggested_questions_json: [],

    evaluation_confidence: 0.88,
    confidence_band: "HIGH",
    low_confidence_alert_flag: false,
    confidence_reasons: ["Complete CV parse", "Blind anonymization verified"],

    blind_mode_applied: true,
    blind_policy_version: "blind-strict-v1.1",

    human_override_flag: false,
    latest_override: null,
    locked_at: null,
    created_at: "2026-12-26T12:05:00.000Z",
  },

  "eval-low-confidence": {
    evaluation_id: "eval-low-confidence",
    tenant_id: "tenant-acme-001",
    application_id: "app-lowconf-01",
    job_id: "job-bi-analyst",
    job_title: "Senior BI & Data Analyst",
    match_id: "match-lowconf-01",
    gap_report_id: "gap-lowconf-01",

    candidate_label: "Candidate #D-2290",
    academic_masked: false,
    pipeline_stage: "Applied",
    unmask_stage: "Shortlisted",

    cv_snapshot_id: "cv_snap_ocr77",
    requirement_version: 3,
    scoring_policy_version: "policy-v2.1",
    evaluation_version: 1,
    prompt_model_version: "eval-llm-v1.4",
    prompt_hash: "sha256:9b41c0a7e2f8",
    reranker_version: "bge-reranker-v2-m3@1.0",
    schema_version: "1.0.0",

    status: "COMPLETED",
    rank_position: 4,
    composite_compatibility_score: 72.4,
    match_tier: "GOOD_FIT",
    rank_components_json: {
      dev15_composite_score: 72.4,
      mandatory_coverage_ratio: 0.67,
      proficiency_adjustment: 0,
      reranker_score: 0.74,
      penalty_cap_applied: false,
      penalty_cap_value: null,
      tie_break_keys: ["72.40", "4/6", "71.00", "0.740", "app-lowconf-01"],
    },

    executive_summary:
      "The candidate appears to have 8 years of analytics and reporting experience, though several project descriptions in the scanned CV were partially truncated during OCR extraction. Core SQL and dashboarding skills are present, but impact metrics could not be reliably verified. Human deep review of the original CV document is recommended.",

    dimension_scores_json: [
      {
        dimension: "CORE_TECHNICAL_COMPETENCE",
        label: "Core Technical Competence",
        score: 74,
        scale: "0_100",
        explanation: "SQL and BI tools detected, with partial OCR loss on project bullet points.",
        evidence_refs: [],
      },
      {
        dimension: "PRACTICAL_EXPERIENCE_DEPTH",
        label: "Practical Experience Depth",
        score: 76,
        scale: "0_100",
        explanation: "8 years of total tenure across analytics roles.",
        evidence_refs: [],
      },
      {
        dimension: "SENIORITY_LEADERSHIP_FIT",
        label: "Seniority & Leadership Fit",
        score: 70,
        scale: "0_100",
        explanation: "Senior job titles present; mentoring scope unclear due to partial text.",
        evidence_refs: [],
      },
      {
        dimension: "DOMAIN_INDUSTRY_ALIGNMENT",
        label: "Domain / Industry Alignment",
        score: 72,
        scale: "0_100",
        explanation: "Commercial operations reporting aligns moderately with retail BI.",
        evidence_refs: [],
      },
      {
        dimension: "ACADEMIC_CERTIFICATION_READINESS",
        label: "Academic & Certification Readiness",
        score: 68,
        scale: "0_100",
        explanation: "Degree section partially extracted from scanned layout.",
        evidence_refs: [],
      },
      {
        dimension: "CAREER_PROGRESSION_CONSISTENCY",
        label: "Career Progression Consistency",
        score: 71,
        scale: "0_100",
        explanation: "Date ranges require quick verification due to overlapping entries.",
        evidence_refs: [],
      },
    ],

    strengths_json: [
      {
        id: "str-lc1",
        text: "8 years of analytics tenure spanning SQL reporting and operational dashboards.",
        evidence_refs: [],
      },
    ],
    risks_and_flags_json: {
      risks: [
        {
          id: "risk-lc1",
          text: "Scanned CV formatting reduced text extraction completeness; key deliverables may be understated.",
          evidence_refs: [],
        },
      ],
      verification_flags: [
        {
          id: "flag-lc1",
          category: "OVERLAPPING_DATES",
          text: "Overlapping employment dates detected between Mar 2021 and Jun 2021.",
          evidence_refs: [],
        },
      ],
    },
    proficiency_inferences_json: [],
    suggested_questions_json: [],

    // Below 0.70 threshold -> triggers "Human Deep-Review Recommended" without lowering rank
    evaluation_confidence: 0.62,
    confidence_band: "LOW",
    low_confidence_alert_flag: true,
    confidence_reasons: [
      "Partial CV parsing (68% completeness due to two-column scanned PDF)",
      "OCR noise detected in employment section",
      "Low skill-taxonomy coverage for non-standard tool names",
    ],

    blind_mode_applied: true,
    blind_policy_version: "blind-v1.0",

    human_override_flag: false,
    latest_override: null,
    locked_at: null,
    created_at: "2026-12-26T13:10:00.000Z",
  },

  "eval-sparse-cv": {
    evaluation_id: "eval-sparse-cv",
    tenant_id: "tenant-acme-001",
    application_id: "app-sparse-01",
    job_id: "job-bi-analyst",
    job_title: "Senior BI & Data Analyst",
    match_id: "match-sparse-01",
    gap_report_id: "gap-sparse-01",

    candidate_label: "Candidate #F-7710",
    academic_masked: false,
    pipeline_stage: "Applied",
    unmask_stage: "Shortlisted",

    cv_snapshot_id: "cv_snap_sparse09",
    requirement_version: 3,
    scoring_policy_version: "policy-v2.1",
    evaluation_version: 1,
    prompt_model_version: "eval-llm-v1.4",
    prompt_hash: "sha256:9b41c0a7e2f8",
    reranker_version: "bge-reranker-v2-m3@1.0",
    schema_version: "1.0.0",

    status: "COMPLETED",
    rank_position: 6,
    composite_compatibility_score: 58.3,
    match_tier: "PARTIAL_FIT",
    rank_components_json: {
      dev15_composite_score: 58.3,
      mandatory_coverage_ratio: 0.5,
      proficiency_adjustment: 0,
      reranker_score: 0.61,
      penalty_cap_applied: false,
      penalty_cap_value: null,
      tie_break_keys: ["58.30", "3/6", "55.00", "0.610", "app-sparse-01"],
    },

    executive_summary:
      "The candidate lists 3 years of general reporting experience in a concise one-page CV with minimal project detail. Core SQL familiarity is present, while several required BI and cloud orchestration skills are not evidenced in the supplied CV. Manual clarification is recommended before drawing conclusions about unevidenced skills.",

    dimension_scores_json: [
      {
        dimension: "CORE_TECHNICAL_COMPETENCE",
        label: "Core Technical Competence",
        score: 60,
        scale: "0_100",
        explanation: "Basic SQL and Excel reporting noted; advanced BI modeling is not evidenced.",
        evidence_refs: [],
      },
      {
        dimension: "PRACTICAL_EXPERIENCE_DEPTH",
        label: "Practical Experience Depth",
        score: 56,
        scale: "0_100",
        explanation: "3 years total experience with brief bullet descriptions.",
        evidence_refs: [],
      },
      {
        dimension: "SENIORITY_LEADERSHIP_FIT",
        label: "Seniority & Leadership Fit",
        score: 50,
        scale: "0_100",
        explanation: "Individual contributor scope; leadership not evidenced in CV.",
        evidence_refs: [],
      },
      {
        dimension: "DOMAIN_INDUSTRY_ALIGNMENT",
        label: "Domain / Industry Alignment",
        score: 62,
        scale: "0_100",
        explanation: "General commercial reporting background.",
        evidence_refs: [],
      },
      {
        dimension: "ACADEMIC_CERTIFICATION_READINESS",
        label: "Academic & Certification Readiness",
        score: 65,
        scale: "0_100",
        explanation: "BSc in Information Technology.",
        evidence_refs: [],
      },
      {
        dimension: "CAREER_PROGRESSION_CONSISTENCY",
        label: "Career Progression Consistency",
        score: 58,
        scale: "0_100",
        explanation: "Early-career trajectory with one 8-month gap in 2024.",
        evidence_refs: [],
      },
    ],

    strengths_json: [
      {
        id: "str-sp1",
        text: "Hands-on SQL reporting for monthly finance summaries.",
        evidence_refs: [],
      },
    ],
    risks_and_flags_json: {
      risks: [
        {
          id: "risk-sp1",
          text: "Several mandatory skills are not evidenced in the supplied CV; this is not proof of missing ability (BR-025).",
          evidence_refs: [],
        },
      ],
      verification_flags: [
        {
          id: "flag-sp1",
          category: "UNEXPLAINED_GAP",
          text: "Timeline gap of 8 months (Jan 2024 – Aug 2024) has no description.",
          evidence_refs: [],
        },
      ],
    },
    proficiency_inferences_json: [
      {
        skill_id: "skill-powerbi",
        skill_name: "Power BI",
        target_level: "ADVANCED_PROFICIENT",
        inferred_level: null,
        recency_tag: "UNKNOWN",
        evidence_status: "KEYWORD_ONLY",
        justification: "Appears only in a comma-separated skills list without project context.",
        confidence: "LOW",
        evidence_refs: [],
      },
      {
        skill_id: "skill-dax",
        skill_name: "DAX",
        target_level: "INTERMEDIATE_WORKING",
        inferred_level: null,
        recency_tag: "UNKNOWN",
        evidence_status: "NOT_EVIDENCED_IN_CV",
        justification: "Not evidenced in CV snapshot; do not treat as confirmed missing.",
        confidence: "LOW",
        evidence_refs: [],
      },
    ],
    suggested_questions_json: [],

    evaluation_confidence: 0.66,
    confidence_band: "LOW",
    low_confidence_alert_flag: true,
    confidence_reasons: [
      "Sparse CV text richness (180 words total)",
      "Multiple skills listed as keywords without project context",
    ],

    blind_mode_applied: true,
    blind_policy_version: "blind-v1.0",

    human_override_flag: false,
    latest_override: null,
    locked_at: null,
    created_at: "2026-12-26T14:00:00.000Z",
  },

  "eval-fallback": {
    evaluation_id: "eval-fallback",
    tenant_id: "tenant-acme-001",
    application_id: "app-fallback-01",
    job_id: "job-bi-analyst",
    job_title: "Senior BI & Data Analyst",
    match_id: "match-fallback-01",
    gap_report_id: "gap-fallback-01",

    candidate_label: "Candidate #E-5521",
    academic_masked: false,
    pipeline_stage: "Applied",
    unmask_stage: "Shortlisted",

    cv_snapshot_id: "cv_snap_fb05",
    requirement_version: 3,
    scoring_policy_version: "policy-v2.1",
    evaluation_version: 1,
    prompt_model_version: "fallback-deterministic-v1",
    prompt_hash: "none",
    reranker_version: "bge-reranker-v2-m3@1.0",
    schema_version: "1.0.0",

    // §12.7: LLM narrative timed out -> preserves DEV-15 score, rule-based proficiency & raw CV preview
    status: "FALLBACK_COMPLETED",
    rank_position: 5,
    composite_compatibility_score: 68.0,
    match_tier: "GOOD_FIT",
    rank_components_json: {
      dev15_composite_score: 74.2,
      mandatory_coverage_ratio: 0.67,
      proficiency_adjustment: 0,
      reranker_score: null,
      penalty_cap_applied: true,
      penalty_cap_value: 69.0,
      tie_break_keys: ["68.00", "4/6", "65.00", "0.000", "app-fallback-01"],
    },

    executive_summary: null,
    dimension_scores_json: [],
    strengths_json: [],
    risks_and_flags_json: {
      risks: [],
      verification_flags: [],
    },
    proficiency_inferences_json: [
      {
        skill_id: "skill-sql",
        skill_name: "SQL",
        target_level: "ADVANCED_PROFICIENT",
        inferred_level: "INTERMEDIATE_WORKING",
        recency_tag: "RECENT_2Y",
        evidence_status: "EVIDENCED",
        justification: "Rule-based inference from 4 years of SQL reporting roles.",
        confidence: "MEDIUM",
        evidence_refs: [],
      },
    ],
    suggested_questions_json: [],

    evaluation_confidence: 0.55,
    confidence_band: "LOW",
    low_confidence_alert_flag: true,
    confidence_reasons: [
      "AI narrative generation timed out after retry; displaying deterministic semantic match score and CV preview",
    ],

    blind_mode_applied: true,
    blind_policy_version: "blind-v1.0",

    human_override_flag: false,
    latest_override: null,
    locked_at: null,
    created_at: "2026-12-26T15:00:00.000Z",
    fallback_cv_preview:
      "Data Analyst (4 years): Built SQL reporting views and Excel/Power BI dashboards for operations teams. Automated monthly reconciliation scripts.",
  },

  "eval-outdated": {
    evaluation_id: "eval-outdated",
    tenant_id: "tenant-acme-001",
    application_id: "app-outdated-01",
    job_id: "job-bi-analyst",
    job_title: "Senior BI & Data Analyst",
    match_id: "match-outdated-01",
    gap_report_id: "gap-outdated-01",

    candidate_label: "Candidate #B-3317",
    academic_masked: false,
    pipeline_stage: "Applied",
    unmask_stage: "Shortlisted",

    cv_snapshot_id: "cv_snap_out03",
    // Evaluated against requirement v2 while job is now at requirement v3 (BR-008)
    requirement_version: 2,
    scoring_policy_version: "policy-v2.0",
    evaluation_version: 1,
    prompt_model_version: "eval-llm-v1.3",
    prompt_hash: "sha256:4a10f9d2c111",
    reranker_version: "bge-reranker-v2-m3@1.0",
    schema_version: "1.0.0",

    status: "OUTDATED_BENCHMARK",
    rank_position: 3,
    composite_compatibility_score: 76.9,
    match_tier: "GOOD_FIT",
    rank_components_json: {
      dev15_composite_score: 76.9,
      mandatory_coverage_ratio: 0.83,
      proficiency_adjustment: 0,
      reranker_score: 0.81,
      penalty_cap_applied: false,
      penalty_cap_value: null,
      tie_break_keys: ["76.90", "5/6", "74.00", "0.810", "app-outdated-01"],
    },

    executive_summary:
      "Evaluated against Requirement v2. The candidate has 5 years of BI reporting experience with strong SQL and dashboard delivery. An explicit Recruiter re-score is required to evaluate against Requirement v3.",
    dimension_scores_json: [],
    strengths_json: [],
    risks_and_flags_json: {
      risks: [],
      verification_flags: [],
    },
    proficiency_inferences_json: [],
    suggested_questions_json: [],

    evaluation_confidence: 0.79,
    confidence_band: "MEDIUM",
    low_confidence_alert_flag: false,
    confidence_reasons: [
      "Job requirements updated to v3 since this evaluation was produced",
    ],

    blind_mode_applied: true,
    blind_policy_version: "blind-v1.0",

    human_override_flag: false,
    latest_override: null,
    locked_at: null,
    created_at: "2026-12-22T09:00:00.000Z",
  },

  "eval-locked": {
    evaluation_id: "eval-locked",
    tenant_id: "tenant-acme-001",
    application_id: "app-locked-01",
    job_id: "job-bi-analyst",
    job_title: "Senior BI & Data Analyst",
    match_id: "match-locked-01",
    gap_report_id: "gap-locked-01",

    candidate_label: "Candidate #G-9901",
    full_name: "Amaya Fernando",
    academic_masked: false,
    pipeline_stage: "Hired",
    unmask_stage: "Shortlisted",

    cv_snapshot_id: "cv_snap_lock99",
    requirement_version: 3,
    scoring_policy_version: "policy-v2.1",
    evaluation_version: 2,
    prompt_model_version: "eval-llm-v1.4",
    prompt_hash: "sha256:9b41c0a7e2f8",
    reranker_version: "bge-reranker-v2-m3@1.0",
    schema_version: "1.0.0",

    status: "COMPLETED",
    rank_position: 1,
    composite_compatibility_score: 86.4,
    match_tier: "STRONG_FIT",
    rank_components_json: {
      dev15_composite_score: 86.4,
      mandatory_coverage_ratio: 1.0,
      proficiency_adjustment: 0,
      reranker_score: 0.94,
      penalty_cap_applied: false,
      penalty_cap_value: null,
      tie_break_keys: ["86.40", "6/6", "88.00", "0.940", "app-locked-01"],
    },

    executive_summary:
      "The candidate has 8 years of BI architecture and analytics leadership experience. Final hiring decision has been recorded and this evaluation is permanently locked for audit integrity.",

    dimension_scores_json: [
      {
        dimension: "CORE_TECHNICAL_COMPETENCE",
        label: "Core Technical Competence",
        score: 90,
        scale: "0_100",
        explanation: "Expert SQL, Power BI, and Azure Data Factory delivery.",
        evidence_refs: [],
      },
      {
        dimension: "PRACTICAL_EXPERIENCE_DEPTH",
        label: "Practical Experience Depth",
        score: 88,
        scale: "0_100",
        explanation: "8 years of production analytics delivery.",
        evidence_refs: [],
      },
      {
        dimension: "SENIORITY_LEADERSHIP_FIT",
        label: "Seniority & Leadership Fit",
        score: 85,
        scale: "0_100",
        explanation: "Managed a 4-person BI team.",
        evidence_refs: [],
      },
      {
        dimension: "DOMAIN_INDUSTRY_ALIGNMENT",
        label: "Domain / Industry Alignment",
        score: 86,
        scale: "0_100",
        explanation: "Direct retail and FMCG analytics domain expertise.",
        evidence_refs: [],
      },
      {
        dimension: "ACADEMIC_CERTIFICATION_READINESS",
        label: "Academic & Certification Readiness",
        score: 82,
        scale: "0_100",
        explanation: "MSc in Data Science + PL-300.",
        evidence_refs: [],
      },
      {
        dimension: "CAREER_PROGRESSION_CONSISTENCY",
        label: "Career Progression Consistency",
        score: 87,
        scale: "0_100",
        explanation: "Consistent upward trajectory over 8 years.",
        evidence_refs: [],
      },
    ],

    strengths_json: [
      {
        id: "str-lk1",
        text: "Led BI platform modernization across 50+ enterprise dashboards.",
        evidence_refs: [],
      },
    ],
    risks_and_flags_json: {
      risks: [],
      verification_flags: [],
    },
    proficiency_inferences_json: [],
    suggested_questions_json: [],

    evaluation_confidence: 0.94,
    confidence_band: "HIGH",
    low_confidence_alert_flag: false,
    confidence_reasons: ["Complete CV parse", "Verified certifications"],

    blind_mode_applied: false,
    blind_policy_version: "blind-v1.0",

    human_override_flag: false,
    latest_override: null,
    locked_at: "2026-12-27T16:00:00.000Z",
    created_at: "2026-12-24T08:30:00.000Z",
  },
};
