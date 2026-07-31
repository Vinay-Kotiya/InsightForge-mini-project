import type { ThemeStatus } from "@/lib/generated/prisma/enums";

type ThemeWithStatus = {
  status: ThemeStatus;
};

export type ReviewSummary = {
  generated: number;
  approved: number;
  rejected: number;
  archived: number;

  activeThemeCount: number;
  reviewedThemeCount: number;
  reviewPercentage: number;

  canCreateReport: boolean;
  isReviewComplete: boolean;
};

export function calculateReviewSummary(
  themes: ThemeWithStatus[],
): ReviewSummary {
  const counts = themes.reduce(
    (summary, theme) => {
      switch (theme.status) {
        case "GENERATED":
          summary.generated += 1;
          break;

        case "APPROVED":
          summary.approved += 1;
          break;

        case "REJECTED":
          summary.rejected += 1;
          break;

        case "ARCHIVED":
          summary.archived += 1;
          break;
      }

      return summary;
    },
    {
      generated: 0,
      approved: 0,
      rejected: 0,
      archived: 0,
    },
  );

  const activeThemeCount = counts.generated + counts.approved + counts.rejected;

  const reviewedThemeCount = counts.approved + counts.rejected;

  const reviewPercentage =
    activeThemeCount === 0
      ? 0
      : Math.round((reviewedThemeCount / activeThemeCount) * 100);

  const isReviewComplete = activeThemeCount > 0 && counts.generated === 0;

  const canCreateReport = isReviewComplete && counts.approved > 0;

  return {
    ...counts,
    activeThemeCount,
    reviewedThemeCount,
    reviewPercentage,
    canCreateReport,
    isReviewComplete,
  };
}
