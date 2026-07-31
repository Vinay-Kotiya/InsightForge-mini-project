import type { Prisma } from "@/lib/generated/prisma/client";

type ThemeSnapshotInput = {
  id: string;
  datasetId: string;
  name: string;
  summary: string;
  recurringProblem: string;
  proposedProblemStatement: string;
  patternType: string;
  status: string;
  historicalComparison: unknown;
  feedbackLinks?: Array<{
    feedbackItemId: string;
    feedbackItem?: {
      referenceId: string;
    };
  }>;
};

export function createThemeSnapshot(
  theme: ThemeSnapshotInput,
): Prisma.InputJsonObject {
  return {
    id: theme.id,
    datasetId: theme.datasetId,
    name: theme.name,
    summary: theme.summary,
    recurringProblem: theme.recurringProblem,
    proposedProblemStatement: theme.proposedProblemStatement,
    patternType: theme.patternType,
    status: theme.status,

    historicalComparison: toJsonValue(theme.historicalComparison),

    feedbackReferences:
      theme.feedbackLinks?.map((link) => ({
        feedbackItemId: link.feedbackItemId,
        referenceId: link.feedbackItem?.referenceId ?? null,
      })) ?? [],
  };
}

function toJsonValue(value: unknown): Prisma.InputJsonValue | null {
  if (value === null || value === undefined) {
    return null;
  }

  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}
