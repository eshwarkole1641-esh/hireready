import { z } from 'zod';

/** Maximum allowed request body or PDF upload size in bytes (50 KB). */
export const MAX_PAYLOAD_BYTES = 50 * 1024;

/**
 * Strips script/style blocks, HTML tags, and unsafe URI schemes from untrusted user input.
 * @param input Raw string supplied by the client.
 * @returns Sanitized plain-text string.
 */
export function sanitizeText(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const cleanRequiredString = (min: number, max: number, label: string) =>
  z
    .string()
    .transform(sanitizeText)
    .refine((val) => val.length >= min, {
      message: `${label} must be at least ${min} characters after sanitization.`,
    })
    .refine((val) => val.length <= max, {
      message: `${label} must not exceed ${max} characters.`,
    });

const cleanOptionalString = (max: number, fallback: string) =>
  z
    .string()
    .optional()
    .transform((val) => (val ? sanitizeText(val) : fallback))
    .refine((val) => val.length <= max, {
      message: `Field must not exceed ${max} characters.`,
    });

/** Module 1: Industry Reality Translator request schema. */
export const discoverSchema = z.object({
  topic: cleanRequiredString(2, 500, 'College topic'),
  currentSemester: cleanOptionalString(120, '5th Semester B.Tech CSE'),
  targetDomain: cleanOptionalString(200, 'Backend & Distributed Systems'),
});

/** Modules 2 & 3: Purpose-Driven Reverse Roadmap request schema. */
export const roadmapSchema = z.object({
  goal: cleanRequiredString(3, 500, 'Career goal'),
  currentSkills: cleanRequiredString(2, 1000, 'Current skills'),
  weeklyHours: z.coerce.number().int().min(2).max(80).default(12),
});

/** Module 3: Context-aware AI Career Agent sidebar request schema. */
export const agentCoachSchema = z.object({
  goal: cleanRequiredString(3, 500, 'Career goal'),
  completedMilestones: z
    .array(cleanRequiredString(1, 200, 'Milestone'))
    .max(40)
    .default([]),
  nextMilestone: cleanRequiredString(2, 300, 'Next milestone'),
  question: cleanOptionalString(500, 'What should I focus on next to prove production readiness?'),
});

/** Module 4: Anti-Tutorial Project Generator request schema. */
export const projectsSchema = z.object({
  targetRole: cleanRequiredString(2, 200, 'Target role'),
  coreStack: cleanRequiredString(2, 400, 'Core tech stack'),
  experienceLevel: cleanOptionalString(100, 'Pre-final year engineering student'),
});

/** Module 5: Resume Surgery request schema. */
export const resumeSurgerySchema = z.object({
  resumeText: z
    .string()
    .optional()
    .transform((val) => (val ? sanitizeText(val) : ''))
    .refine((val) => val.length <= 25000, {
      message: 'Resume text must not exceed 25,000 characters.',
    }),
  targetRole: cleanRequiredString(2, 200, 'Target role'),
});

/** Module 6: Hiring Jury Start request schema. */
export const juryStartSchema = z.object({
  projectTitle: cleanRequiredString(2, 200, 'Project title'),
  projectDescription: cleanRequiredString(20, 12000, 'Project description or README'),
  claimedStack: cleanRequiredString(2, 400, 'Claimed stack'),
});

/** Module 6: Hiring Jury Evaluate request schema. */
export const juryEvaluateSchema = z.object({
  projectTitle: cleanRequiredString(2, 200, 'Project title'),
  projectDescription: cleanRequiredString(20, 12000, 'Project description or README'),
  qaPairs: z
    .array(
      z.object({
        panelist: cleanRequiredString(2, 100, 'Panelist'),
        question: cleanRequiredString(5, 1000, 'Question'),
        answer: cleanRequiredString(5, 3000, 'Candidate answer'),
      }),
    )
    .min(1)
    .max(5),
});

/** Modules 7 & 8: Readiness-Gated Opportunities request schema. */
export const opportunitiesSchema = z.object({
  readinessScore: z.coerce.number().min(0).max(100),
  targetRole: cleanRequiredString(2, 200, 'Target role'),
  primaryStack: cleanRequiredString(2, 400, 'Primary stack'),
  completedModulesCount: z.coerce.number().int().min(0).max(8).default(0),
});

/** Code Proof Lab: GitHub Repository & Code Quality Audit request schema. */
export const codeAuditSchema = z
  .object({
    repoUrl: z
      .string()
      .optional()
      .transform((val) => (val ? val.trim() : '')),
    codeOrReadme: z
      .string()
      .optional()
      .transform((val) => (val ? sanitizeText(val) : ''))
      .refine((val) => val.length <= 18000, {
        message: 'Code or README excerpt must not exceed 18,000 characters.',
      }),
    targetRole: cleanRequiredString(2, 200, 'Target role'),
    claimedStack: cleanOptionalString(400, 'TypeScript, Node.js'),
  })
  .refine(
    (data) => Boolean(data.repoUrl || (data.codeOrReadme && data.codeOrReadme.length >= 20)),
    {
      message:
        'Provide either a public GitHub repository URL or at least 20 characters of code/README.',
    },
  );

/** Outreach Studio: Referral DM, Cold Email & Rejection Recovery request schema. */
export const outreachSchema = z.object({
  mode: z.enum(['referralDm', 'coldEmail', 'rejectionRecovery']),
  targetRole: cleanRequiredString(2, 200, 'Target role'),
  targetCompany: cleanRequiredString(2, 160, 'Target company or team'),
  companyTier: z.enum(['Startup', 'Product MNC', 'High-Growth Scaleup']).default('Product MNC'),
  proofHighlight: cleanRequiredString(10, 3000, 'Verified project or proof highlight'),
  rejectionContext: z
    .string()
    .optional()
    .transform((val) => (val ? sanitizeText(val) : ''))
    .refine((val) => val.length <= 3000, {
      message: 'Rejection context must not exceed 3,000 characters.',
    }),
});

export type DiscoverInput = z.infer<typeof discoverSchema>;
export type RoadmapInput = z.infer<typeof roadmapSchema>;
export type AgentCoachInput = z.infer<typeof agentCoachSchema>;
export type ProjectsInput = z.infer<typeof projectsSchema>;
export type ResumeSurgeryInput = z.infer<typeof resumeSurgerySchema>;
export type JuryStartInput = z.infer<typeof juryStartSchema>;
export type JuryEvaluateInput = z.infer<typeof juryEvaluateSchema>;
export type OpportunitiesInput = z.infer<typeof opportunitiesSchema>;
export type CodeAuditInput = z.infer<typeof codeAuditSchema>;
export type OutreachInput = z.infer<typeof outreachSchema>;
