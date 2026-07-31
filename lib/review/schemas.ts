import { z } from "zod";

export const renameThemeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Theme name must contain at least 3 characters.")
    .max(120, "Theme name cannot exceed 120 characters."),
});

export const updateThemeStatusSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
});

export const mergeThemesSchema = z.object({
  themeIds: z
    .array(z.string().trim().min(1))
    .min(2, "Select at least two themes to merge.")
    .max(10, "You can merge at most ten themes at once."),

  name: z.string().trim().min(3).max(120),

  summary: z.string().trim().min(10).max(1500),

  recurringProblem: z.string().trim().min(10).max(1500),

  proposedProblemStatement: z.string().trim().min(10).max(1500),
});

export const splitThemeChildSchema = z.object({
  name: z.string().trim().min(3).max(120),

  summary: z.string().trim().min(10).max(1500),

  recurringProblem: z.string().trim().min(10).max(1500),

  proposedProblemStatement: z.string().trim().min(10).max(1500),

  feedbackItemIds: z
    .array(z.string().trim().min(1))
    .min(1, "Each split theme requires supporting feedback."),
});

export const splitThemeSchema = z.object({
  children: z
    .array(splitThemeChildSchema)
    .min(2, "A split requires at least two child themes.")
    .max(10),
});

export const createReportSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Report title must contain at least 3 characters.")
    .max(160),
});

export type MergeThemesInput = z.infer<typeof mergeThemesSchema>;

export type SplitThemeInput = z.infer<typeof splitThemeSchema>;
