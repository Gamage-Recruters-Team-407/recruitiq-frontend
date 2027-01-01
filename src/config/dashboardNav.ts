export type UserRole =
  | "super-admin"
  | "company-admin"
  | "hiring-manager"
  | "recruiter"
  | "interviewer"
  | "evaluator"
  | "candidate"
  | "admin";

export type NavIconName =
  | "award"
  | "barChart"
  | "briefcase"
  | "check"
  | "checkSquare"
  | "clipboard"
  | "eyeOff"
  | "fileText"
  | "gitBranch"
  | "graduationCap"
  | "history"
  | "home"
  | "kanban"
  | "layout"
  | "plusCircle"
  | "repeat"
  | "scale"
  | "settings"
  | "shield"
  | "sliders"
  | "sparkles"
  | "star"
  | "upload"
  | "user"
  | "users";

export interface DashboardNavItem {
  href: string;
  label: string;
  icon?: NavIconName;
  badge?: string | number;
  badgeTone?: "slate" | "amber" | "purple";
}

export interface DashboardNavSection {
  title: string;
  items: DashboardNavItem[];
}

export interface SidebarStatusCard {
  title: string;
  statusLabel: string;
  subtitle: string;
  tone?: "emerald" | "teal" | "amber";
}

export interface DashboardUserCard {
  name: string;
  subtitle: string;
  initials: string;
  statusDot?: boolean;
}

export interface RoleNavConfig {
  roleLabel: string;
  portalTitle?: string;
  portalSubtitle?: string;
  envLabel?: string;
  sections: DashboardNavSection[];
  statusCard?: SidebarStatusCard;
  user?: DashboardUserCard;
}

export const ROLE_NAV_CONFIG: Record<UserRole, RoleNavConfig> = {
  "super-admin": {
    roleLabel: "Super Admin",
    envLabel: "Prod · US-East / EU-West",
    sections: [
      {
        title: "OVERVIEW",
        items: [
          {
            href: "/super-admin/dashboard",
            label: "Dashboard",
            icon: "layout",
          },
        ],
      },
      {
        title: "PLATFORM ADMINISTRATION",
        items: [
          {
            href: "/super-admin/companies",
            label: "Company Management",
            icon: "briefcase",
          },
          {
            href: "/super-admin/company-verification",
            label: "Company Verification",
            icon: "shield",
            badge: 18,
            badgeTone: "amber",
          },
          {
            href: "/super-admin/users",
            label: "User Management",
            icon: "users",
          },
          {
            href: "/super-admin/roles",
            label: "Roles & Permissions",
            icon: "shield",
          },
          {
            href: "/super-admin/skill-taxonomy",
            label: "Skill Taxonomy",
            icon: "gitBranch",
            badge: 24,
            badgeTone: "purple",
          },
        ],
      },
      {
        title: "AI GOVERNANCE",
        items: [
          {
            href: "/super-admin/ai-models",
            label: "AI Model Configuration",
            icon: "sliders",
          },
          {
            href: "/super-admin/ai-performance",
            label: "AI Performance Monitoring",
            icon: "barChart",
          },
          {
            href: "/super-admin/ai-fairness",
            label: "AI Fairness & Bias Monitoring",
            icon: "scale",
          },
        ],
      },
      {
        title: "SYSTEM",
        items: [
          {
            href: "/super-admin/audit-logs",
            label: "Audit Logs",
            icon: "fileText",
          },
          {
            href: "/super-admin/compliance",
            label: "Data Retention & Compliance",
            icon: "shield",
          },
          {
            href: "/super-admin/integrations",
            label: "External Integrations",
            icon: "gitBranch",
          },
          {
            href: "/super-admin/settings",
            label: "Platform Settings",
            icon: "settings",
          },
        ],
      },
    ],
    user: {
      name: "Thiwana Sandaru...",
      subtitle: "Super Admin · Root",
      initials: "TS",
      statusDot: true,
    },
  },

  "company-admin": {
    roleLabel: "Company Admin",
    portalTitle: "COMPANY ADMIN PORTAL",
    portalSubtitle: "Tenant Settings, Teams & Billing",
    sections: [
      {
        title: "OVERVIEW",
        items: [
          {
            href: "/company-admin/dashboard",
            label: "Dashboard",
            icon: "layout",
          },
          {
            href: "/company-admin/departments",
            label: "Departments",
            icon: "briefcase",
          },
          {
            href: "/company-admin/users",
            label: "Team & RBAC",
            icon: "users",
            badge: 4,
            badgeTone: "slate",
          },
        ],
      },
      {
        title: "GOVERNANCE & BILLING",
        items: [
          {
            href: "/company-admin/policies",
            label: "Hiring Policies",
            icon: "shield",
          },
          {
            href: "/company-admin/integrations",
            label: "Integrations",
            icon: "gitBranch",
          },
          {
            href: "/company-admin/billing",
            label: "Plan & Billing",
            icon: "clipboard",
          },
          {
            href: "/company-admin/audit-logs",
            label: "Audit Logs",
            icon: "history",
          },
        ],
      },
    ],
    statusCard: {
      title: "Tenant Workspace Active",
      statusLabel: "Online · SSO Enabled",
      subtitle: "Gamage Recruiters (Pvt) Ltd",
      tone: "emerald",
    },
    user: {
      name: "Company Admin",
      subtitle: "Tenant Owner · RBAC",
      initials: "CA",
      statusDot: true,
    },
  },

  "hiring-manager": {
    roleLabel: "Hiring Manager",
    portalTitle: "HIRING MANAGER PORTAL",
    portalSubtitle: "Dept: Data & Analytics · Gamage Recruiters",
    sections: [
      {
        title: "OVERVIEW",
        items: [
          {
            href: "/hiring-manager/dashboard",
            label: "Hiring Manager Dashboard",
            icon: "layout",
          },
        ],
      },
      {
        title: "HIRING DEMAND & REQUISITIONS",
        items: [
          {
            href: "/hiring-manager/requisitions/new",
            label: "Create Recruitment Request",
            icon: "plusCircle",
          },
          {
            href: "/hiring-manager/requisitions",
            label: "Track Requests",
            icon: "repeat",
            badge: 2,
            badgeTone: "slate",
          },
          {
            href: "/hiring-manager/requirements",
            label: "Job Requirement Review",
            icon: "clipboard",
          },
        ],
      },
      {
        title: "PIPELINE & SHORTLISTING",
        items: [
          {
            href: "/hiring-manager/pipeline",
            label: "Pipeline Board (Kanban)",
            icon: "kanban",
            badge: 55,
            badgeTone: "slate",
          },
          {
            href: "/hiring-manager/stages",
            label: "Stage Management",
            icon: "gitBranch",
          },
          {
            href: "/hiring-manager/shortlisted",
            label: "Shortlisted Review",
            icon: "sparkles",
            badge: 5,
            badgeTone: "amber",
          },
          {
            href: "/hiring-manager/decisions/screening",
            label: "Selection & Rejection",
            icon: "checkSquare",
          },
        ],
      },
      {
        title: "FINAL DECISION & AUDIT",
        items: [
          {
            href: "/hiring-manager/decisions",
            label: "Hiring Decision",
            icon: "award",
          },
          {
            href: "/hiring-manager/offers",
            label: "Job Offer Management",
            icon: "briefcase",
            badge: 2,
            badgeTone: "purple",
          },
          {
            href: "/hiring-manager/history",
            label: "Activity History",
            icon: "history",
          },
        ],
      },
    ],
    statusCard: {
      title: "HITL Governance Active",
      statusLabel: "Online · Human-in-the-Loop",
      subtitle: "Department Scope",
      tone: "teal",
    },
    user: {
      name: "Dinuk Deshan",
      subtitle: "Hiring Manager · Sec 4.1 RBAC",
      initials: "DD",
      statusDot: true,
    },
  },

  recruiter: {
    roleLabel: "Recruiter",
    portalTitle: "RECRUITER WORKSPACE",
    portalSubtitle: "Talent Sourcing & Evaluation",
    sections: [
      {
        title: "EVALUATION",
        items: [
          { href: "/recruiter/dashboard", label: "Dashboard", icon: "layout" },
          {
            href: "/recruiter/leaderboard",
            label: "AI Leaderboard",
            icon: "award",
          },
          {
            href: "/recruiter/scorecards",
            label: "Scorecards",
            icon: "clipboard",
          },
          {
            href: "/recruiter/blind-screening",
            label: "Blind Screening",
            icon: "eyeOff",
            badge: 4,
            badgeTone: "purple",
          },
          {
            href: "/recruiter/overrides",
            label: "Override & Review",
            icon: "checkSquare",
          },
        ],
      },
      {
        title: "REPORTS & AUDIT",
        items: [
          {
            href: "/recruiter/history",
            label: "Evaluation History",
            icon: "history",
          },
          {
            href: "/recruiter/decision-profile",
            label: "Decision Profile",
            icon: "gitBranch",
          },
          {
            href: "/recruiter/evaluations/new",
            label: "New Evaluation",
            icon: "plusCircle",
          },
        ],
      },
    ],
    statusCard: {
      title: "AI Ranking Engine v2.4",
      statusLabel: "Online · Advisory Only",
      subtitle: "Gamage Recruiters (Tenant)",
      tone: "emerald",
    },
    user: {
      name: "Dewshan Perera",
      subtitle: "Recruiter · Tenant Scope",
      initials: "DP",
      statusDot: true,
    },
  },

  interviewer: {
    roleLabel: "Interviewer",
    portalTitle: "INTERVIEWER PORTAL",
    portalSubtitle: "Structured Panels & Scorecards",
    sections: [
      {
        title: "INTERVIEWS",
        items: [
          {
            href: "/interviewer/dashboard",
            label: "Dashboard",
            icon: "layout",
          },
          {
            href: "/interviewer/schedule",
            label: "Scheduled Panels",
            icon: "kanban",
            badge: 3,
            badgeTone: "amber",
          },
          {
            href: "/interviewer/scorecards",
            label: "Pending Scorecards",
            icon: "clipboard",
          },
          {
            href: "/interviewer/questions",
            label: "AI Questions",
            icon: "sparkles",
          },
          {
            href: "/interviewer/feedback",
            label: "Panel Feedback",
            icon: "checkSquare",
          },
        ],
      },
      {
        title: "HISTORY",
        items: [
          {
            href: "/interviewer/history",
            label: "Completed Interviews",
            icon: "history",
          },
          {
            href: "/interviewer/guidelines",
            label: "Rubric Guidelines",
            icon: "shield",
          },
        ],
      },
    ],
    statusCard: {
      title: "Blind Rubric Mode",
      statusLabel: "Online · Advisory Notes",
      subtitle: "Panel Scope",
      tone: "teal",
    },
    user: {
      name: "Panel Interviewer",
      subtitle: "Technical Panelist",
      initials: "PI",
      statusDot: true,
    },
  },

  evaluator: {
    roleLabel: "Evaluator",
    portalTitle: "PANEL EVALUATOR",
    portalSubtitle: "Scorecards & Technical Review",
    sections: [
      {
        title: "EVALUATION",
        items: [
          { href: "/evaluator/dashboard", label: "Dashboard", icon: "layout" },
          {
            href: "/evaluator/scorecards",
            label: "Pending Scorecards",
            icon: "clipboard",
            badge: 3,
            badgeTone: "amber",
          },
          {
            href: "/evaluator/comparisons",
            label: "Candidate Comparisons",
            icon: "repeat",
          },
        ],
      },
      {
        title: "RECORDS",
        items: [
          {
            href: "/evaluator/history",
            label: "Completed Reviews",
            icon: "history",
          },
        ],
      },
    ],
    statusCard: {
      title: "Rubric Calibration v1.8",
      statusLabel: "Online · Blinded Mode",
      subtitle: "Interview Panel",
      tone: "teal",
    },
    user: {
      name: "Panel Reviewer",
      subtitle: "Technical Evaluator",
      initials: "PR",
      statusDot: true,
    },
  },

  candidate: {
    roleLabel: "Candidate",
    sections: [
      {
        title: "MY PROFILE",
        items: [
          { href: "/candidate/dashboard", label: "Dashboard", icon: "home" },
          {
            href: "/candidate/profile",
            label: "Personal profile",
            icon: "user",
          },
          {
            href: "/candidate/education",
            label: "Education",
            icon: "graduationCap",
          },
          {
            href: "/candidate/experience",
            label: "Work experience",
            icon: "briefcase",
          },
          {
            href: "/candidate/skills",
            label: "Skills & certifications",
            icon: "star",
          },
        ],
      },
      {
        title: "CV MANAGEMENT",
        items: [
          {
            href: "/candidate/cv/upload",
            label: "Upload CV",
            icon: "upload",
          },
          { href: "/candidate/cv/list", label: "My CVs", icon: "fileText" },
          {
            href: "/candidate/cv/extraction",
            label: "AI extraction review",
            icon: "sparkles",
          },
          {
            href: "/candidate/cv/verify",
            label: "Verify & correct",
            icon: "check",
          },
          {
            href: "/candidate/cv/history",
            label: "Version history",
            icon: "history",
          },
        ],
      },
      {
        title: "SETTINGS",
        items: [
          {
            href: "/candidate/privacy",
            label: "Privacy & consent",
            icon: "shield",
          },
        ],
      },
    ],
  },

  admin: {
    roleLabel: "Operations Admin",
    portalTitle: "ADMIN CONSOLE",
    portalSubtitle: "Workspace & Integrations",
    sections: [
      {
        title: "MANAGEMENT",
        items: [
          { href: "/admin/dashboard", label: "Dashboard", icon: "layout" },
          { href: "/admin/teams", label: "Teams & Roles", icon: "users" },
          {
            href: "/admin/integrations",
            label: "Integrations",
            icon: "gitBranch",
          },
        ],
      },
      {
        title: "AUDIT",
        items: [{ href: "/admin/logs", label: "Audit Logs", icon: "history" }],
      },
    ],
    statusCard: {
      title: "Sync Engine",
      statusLabel: "Online · All Webhooks OK",
      subtitle: "Operations Scope",
      tone: "emerald",
    },
    user: {
      name: "Operations Admin",
      subtitle: "Workspace Admin",
      initials: "OA",
      statusDot: true,
    },
  },
};
