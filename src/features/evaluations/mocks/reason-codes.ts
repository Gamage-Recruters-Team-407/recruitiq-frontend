import type { ReasonCode } from "../types";

export const MOCK_REASON_CODES: ReasonCode[] = [
  {
    code: "DOMAIN_NUANCE_MISSED",
    label: "Domain nuance missed by AI",
    description:
      "Candidate demonstrates specialized industry or domain knowledge that the automated model underweighted.",
  },
  {
    code: "PORTFOLIO_STRONGER_THAN_CV",
    label: "Portfolio/GitHub stronger than CV",
    description:
      "External work samples, repositories, or published artifacts show stronger capability than the CV text.",
  },
  {
    code: "CV_OVERSTATED_SKILL",
    label: "CV overstated actual skill",
    description:
      "Review of project scope, screening notes, or references suggests lower practical depth than claimed.",
  },
  {
    code: "NON_STANDARD_CAREER_PATH",
    label: "Non-standard career path",
    description:
      "Transferable experience, career transition, or non-traditional credentials warrant human recalibration.",
  },
];
