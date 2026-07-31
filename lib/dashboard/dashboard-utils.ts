import type { ThemeStatus } from "@/lib/generated/prisma/enums";

type ThemeStatusRecord = {
  status: ThemeStatus;
};

export type DatasetReviewSummary = {
  generated: number;
  approved: number;
  rejected: number;
  archived: number;
  activeCount: number;
  reviewedCount: number;
  percentage: number;
  canCreateReport: boolean;
};

export function calculateDatasetReviewSummary(
  themes: ThemeStatusRecord[],
): DatasetReviewSummary {
  const counts = themes.reduce(
    (result, theme) => {
      switch (theme.status) {
        case "GENERATED":
          result.generated += 1;
          break;

        case "APPROVED":
          result.approved += 1;
          break;

        case "REJECTED":
          result.rejected += 1;
          break;

        case "ARCHIVED":
          result.archived += 1;
          break;
      }

      return result;
    },
    {
      generated: 0,
      approved: 0,
      rejected: 0,
      archived: 0,
    },
  );

  const activeCount = counts.generated + counts.approved + counts.rejected;

  const reviewedCount = counts.approved + counts.rejected;

  const percentage =
    activeCount === 0 ? 0 : Math.round((reviewedCount / activeCount) * 100);

  return {
    ...counts,
    activeCount,
    reviewedCount,
    percentage,

    canCreateReport: counts.generated === 0 && counts.approved > 0,
  };
}

export function formatDashboardDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function formatRelativeDashboardDate(value: Date | string) {
  const date = new Date(value);
  const now = new Date();

  const differenceInMilliseconds = date.getTime() - now.getTime();

  const differenceInDays = Math.round(
    differenceInMilliseconds / (1000 * 60 * 60 * 24),
  );

  const formatter = new Intl.RelativeTimeFormat("en", {
    numeric: "auto",
  });

  if (Math.abs(differenceInDays) < 1) {
    const differenceInHours = Math.round(
      differenceInMilliseconds / (1000 * 60 * 60),
    );

    return formatter.format(differenceInHours, "hour");
  }

  if (Math.abs(differenceInDays) < 30) {
    return formatter.format(differenceInDays, "day");
  }

  return formatDashboardDate(date);
}
