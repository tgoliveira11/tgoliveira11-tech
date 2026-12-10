import { z } from "zod";
import { PROFESSIONAL_CANON, assertProfessionalIntegrity } from "./professional-profile";

const yearMonthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
const practiceSchema = z.enum(["hands-on", "accountable-leadership", "writing"]);

const skillItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  aliases: z.array(z.object({ value: z.string().min(1), meaning: z.string().min(1) })).min(1),
  practice: z.array(practiceSchema).min(1),
  experienceIds: z.array(z.string().min(1)).min(1),
  projectIds: z.array(z.string().min(1)),
  evidenceIds: z.array(z.string().min(1)).min(1),
  lastKnown: z.object({
    start: yearMonthSchema,
    end: yearMonthSchema.nullable(),
    basis: z.string().min(1),
  }).nullable(),
});

export const professionalCanonSchema = z.object({
  profile: z.object({
    name: z.string().min(1),
    headline: z.string().min(1),
    summary: z.string().min(1),
    statedMinimumYears: z.number().int().positive(),
    careerStart: yearMonthSchema,
    dataUpdatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    availability: z.object({
      statement: z.string().min(1),
      startDate: z.null(),
    }),
    location: z.object({
      city: z.string().min(1),
      country: z.string().min(1),
    }),
    targetRoles: z.array(z.string().min(1)).min(1),
    languages: z.array(z.object({
      code: z.string().min(2),
      name: z.string().min(1),
      proficiency: z.string().min(1),
    })).length(3),
  }),
  experience: z.array(z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    organization: z.string().min(1),
    start: yearMonthSchema,
    end: yearMonthSchema.nullable(),
    status: z.enum(["current", "prior"]),
    summary: z.string().min(1),
    highlights: z.array(z.string().min(1)).min(1),
  })).length(8),
  skillGroups: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    items: z.array(skillItemSchema).min(1),
  })).min(1),
  projects: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    experienceId: z.string().min(1),
    problem: z.string().min(1),
    responsibility: z.string().min(1),
    approach: z.string().min(1),
    technologies: z.array(z.string().min(1)).min(1),
    outcome: z.string().min(1),
    limitations: z.string().min(1),
    evidenceIds: z.array(z.string().min(1)).min(1),
  })).min(1),
  evidence: z.array(z.object({
    id: z.string().min(1),
    kind: z.enum(["role", "writing", "repository", "education", "certification"]),
    label: z.string().min(1),
    scope: z.string().min(1),
  })).min(1),
  openSource: z.array(z.object({
    id: z.string().min(1),
    url: z.string().url(),
    role: z.literal("owner"),
    liveMetadataChecked: z.boolean(),
  })).length(3),
});

export const publicProfileDocumentSchema = z.object({
  schemaVersion: z.literal("1.0.0"),
  id: z.string().url(),
  updatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  actualRole: z.object({
    title: z.string().min(1),
    organization: z.string().min(1),
    end: z.null(),
    status: z.literal("employment"),
  }),
  targetRoles: z.array(z.object({
    name: z.string().min(1),
    status: z.literal("interest"),
  })).min(1),
  resources: z.object({
    profile: z.string().url(),
    resume: z.string().url(),
  }),
}).passthrough();

export function validateProfessionalCanon() {
  const parsed = professionalCanonSchema.parse(PROFESSIONAL_CANON);
  assertProfessionalIntegrity();
  return parsed;
}
