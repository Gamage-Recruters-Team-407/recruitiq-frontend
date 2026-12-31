// DEV-05 | companies | frontend form validation & select options
import { z } from "zod";
import type { Option } from "@/components/ui";
import { COMPANY_SIZES, type CompanySize } from "../types";

export const INDUSTRY_OPTIONS: readonly Option<string>[] = [
  { value: "Information Technology", label: "Information Technology & Software" },
  { value: "Finance & Banking", label: "Finance, Banking & FinTech" },
  { value: "Healthcare", label: "Healthcare & Life Sciences" },
  { value: "E-Commerce & Retail", label: "E-Commerce & Retail" },
  { value: "Manufacturing", label: "Manufacturing & Engineering" },
  { value: "Telecommunications", label: "Telecommunications" },
  { value: "Education & EdTech", label: "Education & EdTech" },
  { value: "Hospitality & Tourism", label: "Hospitality & Tourism" },
  { value: "Logistics & Supply Chain", label: "Logistics & Supply Chain" },
  { value: "Consulting & Professional Services", label: "Consulting & Professional Services" },
  { value: "Other", label: "Other" },
];

export const COMPANY_SIZE_OPTIONS: readonly Option<CompanySize>[] = [
  { value: "1-10", label: "1–10 employees" },
  { value: "11-50", label: "11–50 employees" },
  { value: "51-200", label: "51–200 employees" },
  { value: "201-500", label: "201–500 employees" },
  { value: "501-1000", label: "501–1,000 employees" },
  { value: "1000+", label: "1,000+ employees" },
];

export const BRAND_COLOR_SWATCHES = [
  "#2563EB",
  "#0D9488",
  "#0F172A",
  "#7C3AED",
  "#059669",
  "#DC2626",
  "#D97706",
] as const;

const optionalUrl = z
  .union([
    z.string().trim().url("Enter a valid URL (e.g. https://company.lk)"),
    z.literal(""),
  ])
  .optional();

export const registerCompanyFormSchema = z.object({
  legalName: z
    .string()
    .trim()
    .min(2, "Legal company name must be at least 2 characters")
    .max(150, "Legal company name is too long"),
  displayName: z
    .string()
    .trim()
    .max(150, "Display name is too long")
    .refine((val) => val.length === 0 || val.length >= 2, {
      message: "Display name must be at least 2 characters",
    }),
  registrationNumber: z
    .string()
    .trim()
    .min(2, "Business registration number (BR) is required")
    .max(80, "Registration number is too long"),
  businessEmail: z
    .string()
    .trim()
    .email("Enter a valid official business email"),
  domain: z.string().trim().max(120, "Domain is too long"),
  website: optionalUrl,
  industry: z.string().trim().min(2, "Please select an industry"),
  companySize: z.enum(COMPANY_SIZES, {
    message: "Please select a company size",
  }),
  city: z.string().trim().max(100, "City name is too long"),
  country: z.string().trim().max(100, "Country name is too long"),
});

export type RegisterCompanyFormValues = z.infer<
  typeof registerCompanyFormSchema
>;

export const updateCompanyProfileFormSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters")
    .max(150, "Display name is too long"),
  tagline: z.string().trim().max(160, "Tagline must be 160 characters or less"),
  description: z
    .string()
    .trim()
    .max(3000, "Description must be 3000 characters or less"),
  industry: z.string().trim().min(2, "Please select an industry"),
  companySize: z.enum(COMPANY_SIZES, {
    message: "Please select a company size",
  }),
  website: optionalUrl,
  address: z.string().trim().max(250, "Address is too long"),
  city: z.string().trim().max(100, "City is too long"),
  country: z.string().trim().max(100, "Country is too long"),
  linkedin: optionalUrl,
  twitter: optionalUrl,
  facebook: optionalUrl,
  github: optionalUrl,
  brandColor: z
    .union([
      z
        .string()
        .trim()
        .regex(
          /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/,
          "Enter a valid hex color (e.g. #2563EB)"
        ),
      z.literal(""),
    ])
    .optional(),
  isPublic: z.boolean(),
});

export type UpdateCompanyProfileFormValues = z.infer<
  typeof updateCompanyProfileFormSchema
>;
