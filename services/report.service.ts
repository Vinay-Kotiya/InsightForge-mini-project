import "server-only";

import {
  ReportStatus,
  ReviewActionType,
  ThemeStatus,
} from "@/lib/generated/prisma/enums";
import { db } from "@/lib/db";
import { ReportCreationError } from "@/lib/review/errors";

export async function createReviewedReport({
  datasetId,
  title,
}: {
  datasetId: string;
  title: string;
}) {
  const existingFinalReport = await db.report.findFirst({
    where: {
      datasetId,
      status: ReportStatus.FINAL,
    },
    select: {
      id: true,
    },
  });

  if (existingFinalReport) {
    throw new ReportCreationError(
      "A final reviewed report already exists for this dataset.",
    );
  }

  const dataset = await db.dataset.findUnique({
    where: {
      id: datasetId,
    },
    include: {
      feedbackItems: {
        select: {
          id: true,
        },
      },

      themes: {
        where: {
          status: ThemeStatus.APPROVED,
        },
        orderBy: {
          createdAt: "asc",
        },
        include: {
          feedbackLinks: {
            orderBy: {
              feedbackItem: {
                rowNumber: "asc",
              },
            },
            include: {
              feedbackItem: true,
            },
          },
        },
      },
    },
  });

  if (!dataset) {
    throw new ReportCreationError("Dataset was not found.");
  }

  if (dataset.themes.length === 0) {
    throw new ReportCreationError(
      "Approve at least one theme before creating a report.",
    );
  }

  const pendingThemeCount = await db.theme.count({
    where: {
      datasetId,
      status: ThemeStatus.GENERATED,
    },
  });

  if (pendingThemeCount > 0) {
    throw new ReportCreationError(
      "Review all generated themes before creating the final report.",
    );
  }

  return db.$transaction(async (transaction) => {
    const report = await transaction.report.create({
      data: {
        datasetId,
        title: title.trim(),
        status: ReportStatus.FINAL,

        totalFeedbackCount: dataset.feedbackItems.length,

        approvedThemeCount: dataset.themes.length,

        themes: {
          create: dataset.themes.map((theme, index) => ({
            themeId: theme.id,
            position: index + 1,

            name: theme.name,
            summary: theme.summary,
            recurringProblem: theme.recurringProblem,
            proposedProblemStatement: theme.proposedProblemStatement,
            patternType: theme.patternType,

            supportingFeedbackCount: theme.feedbackLinks.length,

            historicalComparison:
              theme.historicalComparison === null
                ? undefined
                : theme.historicalComparison,

            feedbackCitations: {
              create: theme.feedbackLinks.map(({ feedbackItem }) => ({
                feedbackItemId: feedbackItem.id,
                referenceId: feedbackItem.referenceId,
                feedbackText: feedbackItem.feedbackText,
                source: feedbackItem.source,
                userType: feedbackItem.userType,
                productArea: feedbackItem.productArea,
                feedbackDate: feedbackItem.feedbackDate,
                rating: feedbackItem.rating,
              })),
            },
          })),
        },
      },
      include: {
        themes: {
          orderBy: {
            position: "asc",
          },
          include: {
            feedbackCitations: true,
          },
        },
      },
    });

    await transaction.themeReviewEvent.create({
      data: {
        datasetId,
        action: ReviewActionType.REPORT_CREATED,

        newValue: {
          reportId: report.id,
          title: report.title,
          approvedThemeCount: report.approvedThemeCount,
          totalFeedbackCount: report.totalFeedbackCount,
        },

        metadata: {
          approvedThemeIds: dataset.themes.map((theme) => theme.id),
        },
      },
    });

    return report;
  });
}

export async function getReportById(reportId: string) {
  const report = await db.report.findUnique({
    where: {
      id: reportId,
    },

    include: {
      dataset: {
        select: {
          id: true,
          name: true,
          createdAt: true,
        },
      },

      themes: {
        orderBy: {
          position: "asc",
        },

        include: {
          feedbackCitations: {
            orderBy: {
              referenceId: "asc",
            },
          },
        },
      },
    },
  });

  if (!report) {
    return null;
  }

  const totalCitationCount = report.themes.reduce(
    (count, theme) => count + theme.feedbackCitations.length,
    0,
  );

  const historicalComparisonCount = report.themes.filter((theme) => {
    if (
      typeof theme.historicalComparison !== "object" ||
      theme.historicalComparison === null ||
      Array.isArray(theme.historicalComparison)
    ) {
      return false;
    }

    const comparison = theme.historicalComparison as Record<string, unknown>;

    return (
      Array.isArray(comparison.relatedHistoricalThemeIds) &&
      comparison.relatedHistoricalThemeIds.length > 0
    );
  }).length;

  return {
    ...report,
    totalCitationCount,
    historicalComparisonCount,
  };
}

// export async function getReportById(reportId: string) {
//   return db.report.findUnique({
//     where: {
//       id: reportId,
//     },
//     include: {
//       dataset: {
//         select: {
//           id: true,
//           name: true,
//           createdAt: true,
//         },
//       },

//       themes: {
//         orderBy: {
//           position: "asc",
//         },
//         include: {
//           feedbackCitations: {
//             orderBy: {
//               referenceId: "asc",
//             },
//           },
//         },
//       },
//     },
//   });
// }
