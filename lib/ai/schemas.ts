import { z } from "zod";

export const aiThemeSchema = z.object({
  // name: z
  //   .string()
  //   .trim()
  //   .min(3)
  //   .max(120)
  //   .describe("Concise factual theme name"),
  name: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .describe(
      "A concise human-readable title in title case. Do not use IDs, slugs, prefixes, kebab-case, snake_case, or names beginning with 'theme'.",
    ),

  summary: z
    .string()
    .trim()
    .min(10)
    .max(1000)
    .describe("Neutral summary of the shared feedback"),

  // recurringProblem: z
  //   .string()
  //   .trim()
  //   .min(10)
  //   .max(1000)
  //   .describe("Description of the repeated user difficulty"),

  // proposedProblemStatement: z
  //   .string()
  //   .trim()
  //   .min(10)
  //   .max(1000)
  //   .describe("A user-focused problem statement without proposing a solution"),
  recurringProblem: z
    .string()
    .trim()
    .min(10)
    .max(1000)
    .describe(
      "A concise synthesis of the observed evidence pattern. Describe what repeatedly happens without copying the full problem statement.",
    ),

  proposedProblemStatement: z
    .string()
    .trim()
    .min(10)
    .max(1000)
    .describe(
      "A polished user-centered problem statement explaining who is affected, what they need or struggle with, the context, and the consequence. It must be meaningfully different from recurringProblem.",
    ),

  citedFeedbackReferenceIds: z
    .array(
      z
        .string()
        .regex(/^FB-\d{3,}$/, "Citation must use an FB-001-style reference"),
    )
    .min(1)
    .max(100),

  relatedHistoricalThemeIds: z.array(z.string().trim().min(1)).max(20),

  historicalComparisonSummary: z.string().trim().max(1000).nullable(),
});

export const aiSynthesisOutputSchema = z.object({
  themes: z.array(aiThemeSchema).min(1).max(30),
});

export type AiThemeOutput = z.infer<typeof aiThemeSchema>;
export type AiSynthesisOutput = z.infer<typeof aiSynthesisOutputSchema>;
