import { z } from "zod";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const datasetMetadataSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Dataset name must contain at least 3 characters.")
    .max(100, "Dataset name cannot exceed 100 characters."),
});

export const normalizedFeedbackRowSchema = z.object({
  feedbackText: z
    .string()
    .trim()
    .min(3, "Feedback text must contain at least 3 characters.")
    .max(5000, "Feedback text cannot exceed 5,000 characters."),

  source: z
    .string()
    .trim()
    .min(1, "Source is required.")
    .max(100, "Source cannot exceed 100 characters."),

  userType: z
    .string()
    .trim()
    .min(1, "User type is required.")
    .max(100, "User type cannot exceed 100 characters."),

  productArea: z
    .string()
    .trim()
    .min(1, "Product area is required.")
    .max(100, "Product area cannot exceed 100 characters."),

  date: z
    .string()
    .trim()
    .regex(ISO_DATE_PATTERN, "Date must use YYYY-MM-DD format.")
    .refine(isValidCalendarDate, "Date is not a valid calendar date."),

  rating: z
    .union([z.string(), z.number(), z.null()])
    .transform((value, context): number | null => {
      if (value === null || value === "") {
        return null;
      }

      const parsedRating =
        typeof value === "number" ? value : Number(value.trim());

      if (!Number.isFinite(parsedRating)) {
        context.addIssue({
          code: "custom",
          message: "Rating must be a valid number when provided.",
        });

        return z.NEVER;
      }

      return parsedRating;
    }),
});

function isValidCalendarDate(value: string): boolean {
  const parsedDate = new Date(`${value}T00:00:00.000Z`);

  if (Number.isNaN(parsedDate.getTime())) {
    return false;
  }

  return parsedDate.toISOString().slice(0, 10) === value;
}
