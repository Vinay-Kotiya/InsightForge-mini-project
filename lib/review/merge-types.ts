import type { ReviewTheme } from "@/lib/review/types";

export type MergeThemeSelection = Pick<
  ReviewTheme,
  | "id"
  | "name"
  | "summary"
  | "recurringProblem"
  | "proposedProblemStatement"
  | "status"
> & {
  feedbackCount: number;
};
