import { z } from "zod";

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkMemoryRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const current = rateBuckets.get(key);

  if (!current || current.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    if (rateBuckets.size > 5000) {
      for (const [k, v] of rateBuckets) {
        if (v.resetAt <= now) rateBuckets.delete(k);
      }
    }
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (current.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function getRequestIp(request: Request): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const vercelIp = request.headers
    .get("x-vercel-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  if (vercelIp) return vercelIp;
  const forwarded = request.headers
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  return forwarded || "unknown";
}

function isSafeHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export function isValidLinkedInUrl(value: string): boolean {
  if (!isSafeHttpUrl(value)) return false;
  try {
    const u = new URL(value);
    const host = u.hostname.toLowerCase();
    return (
      (host === "linkedin.com" || host === "www.linkedin.com" || host.endsWith(".linkedin.com")) &&
      u.pathname.length > 1
    );
  } catch {
    return false;
  }
}

const optionalUrlSchema = z
  .string()
  .trim()
  .max(500)
  .optional()
  .or(z.literal(""))
  .refine((val) => !val || isSafeHttpUrl(val), {
    message: "Enter a valid http:// or https:// URL.",
  });

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name.").max(120),
    email: z.string().trim().email("Enter a valid email address.").max(254),
    phone: z
      .string()
      .trim()
      .min(6, "Enter a valid phone number.")
      .max(30),
    country: z.string().trim().min(2, "Enter your country.").max(100),
    cityState: z.string().trim().min(2, "Enter your city/state.").max(120),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(100),
    confirmPassword: z.string().min(8).max(100),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(254),
  password: z.string().min(1, "Enter your password.").max(100),
});

export const otpVerifySchema = z.object({
  email: z.string().trim().email().max(254).optional(),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit verification code."),
});

export const sendOtpSchema = z.object({
  email: z.string().trim().email().max(254).optional(),
});

const stringListSchema = z
  .array(z.string().trim().min(1).max(80))
  .max(30);

export const draftProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(30).optional(),
  country: z.string().trim().max(100).optional(),
  cityState: z.string().trim().max(120).optional(),
  skills: stringListSchema.optional(),
  languages: stringListSchema.optional(),
  education: z.string().trim().max(300).optional(),
  experienceYears: z.coerce.number().min(0).max(60).optional(),
  domains: stringListSchema.optional(),
  linkedinUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .refine((val) => !val || isValidLinkedInUrl(val), {
      message: "Enter a valid LinkedIn profile URL (e.g. https://linkedin.com/in/your-name).",
    }),
  portfolioUrl: optionalUrlSchema,
  resumeUrl: optionalUrlSchema,
  availabilityHours: z.coerce.number().int().min(1).max(80).optional(),
  expectedHourlyRate: z.union([z.coerce.number().min(0).max(1000), z.null(), z.literal("")]).optional(),
  draftStep: z.coerce.number().int().min(1).max(4).optional(),
});

export const submitProfileSchema = z.object({
  skills: z.array(z.string().trim().min(1).max(80)).min(1, "Select or add at least one skill.").max(30),
  languages: z.array(z.string().trim().min(1).max(80)).min(1, "Add at least one language.").max(20),
  education: z.string().trim().min(2, "Enter your education background.").max(300),
  experienceYears: z.coerce.number().min(0, "Experience cannot be negative.").max(60),
  domains: z.array(z.string().trim().min(1).max(80)).min(1, "Select at least one domain expertise.").max(20),
  linkedinUrl: z
    .string()
    .trim()
    .min(10, "Enter your LinkedIn profile URL.")
    .max(500)
    .refine(isValidLinkedInUrl, {
      message: "Enter a valid LinkedIn URL (https://www.linkedin.com/in/...).",
    }),
  portfolioUrl: optionalUrlSchema,
  resumeUrl: optionalUrlSchema,
  availabilityHours: z.coerce.number().int().min(1, "Minimum 1 hour/week.").max(80, "Maximum 80 hours/week."),
  expectedHourlyRate: z.union([z.coerce.number().min(0).max(1000), z.null(), z.literal("")]).optional(),
  acceptedTerms: z.literal(true, {
    message: "You must accept the Terms of Service and Privacy Policy.",
  }),
});

export const jobRoleSchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(5000),
  requiredSkills: stringListSchema.default([]),
  languages: stringListSchema.default([]),
  domain: z.string().trim().min(2).max(100),
  ratersNeeded: z.coerce.number().int().min(1).max(10000),
  payRate: z.coerce.number().min(0).max(10000),
  duration: z.string().trim().min(1).max(120),
  deadline: z.string().trim().nullable().optional(),
  status: z.enum(["OPEN", "CLOSED"]).default("OPEN"),
});

export const projectSchema = z.object({
  jobRoleId: z.string().uuid().nullable().optional(),
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(5000),
  domain: z.string().trim().min(2).max(100),
  requiredSkills: stringListSchema.default([]),
  languages: stringListSchema.default([]),
  payRate: z.coerce.number().min(0).max(10000),
  duration: z.string().trim().min(1).max(120),
  deadline: z.string().trim().nullable().optional(),
  status: z.enum(["DRAFT", "ACTIVE", "COMPLETED"]).default("DRAFT"),
});

export const applicationReviewSchema = z.object({
  action: z.enum(["APPROVE", "REJECT", "NEEDS_MORE_INFO"]),
  reason: z.string().trim().max(2000).optional(),
});

export const bulkApproveSchema = z.object({
  mode: z.enum(["SELECTED", "ALL_SUBMITTED"]),
  applicationIds: z.array(z.string().uuid()).max(50).optional(),
  batchSize: z.coerce.number().int().min(1).max(25).default(20),
});

export const projectApplicantActionSchema = z.object({
  applicationId: z.string().uuid(),
  status: z.enum(["SHORTLISTED", "SELECTED", "REJECTED"]),
});

export const paginationSchema = (searchParams: URLSearchParams) => {
  const page = Math.max(1, Number(searchParams.get("page") || 1) || 1);
  const pageSize = Math.min(
    50,
    Math.max(1, Number(searchParams.get("pageSize") || 10) || 10)
  );
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  return { page, pageSize, from, to };
};
