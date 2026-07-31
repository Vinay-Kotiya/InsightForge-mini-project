import "server-only";

import { ReportStatus, ThemeStatus } from "@/lib/generated/prisma/enums";
import { db } from "@/lib/db";

export async function getReportsPageData() {
  const [
    reports,
    reportCount,
    totalReportedFeedback,
    totalApprovedReportThemes,
    datasetsReadyForReport,
  ] = await Promise.all([
    db.report.findMany({
      orderBy: {
        createdAt: "desc",
      },

      select: {
        id: true,
        title: true,
        status: true,
        totalFeedbackCount: true,
        approvedThemeCount: true,
        createdAt: true,
        updatedAt: true,

        dataset: {
          select: {
            id: true,
            name: true,
            originalFileName: true,
          },
        },

        themes: {
          orderBy: {
            position: "asc",
          },

          take: 3,

          select: {
            id: true,
            name: true,
            position: true,
            patternType: true,
            supportingFeedbackCount: true,
          },
        },

        _count: {
          select: {
            themes: true,
          },
        },
      },
    }),

    db.report.count({
      where: {
        status: ReportStatus.FINAL,
      },
    }),

    db.report.aggregate({
      where: {
        status: ReportStatus.FINAL,
      },

      _sum: {
        totalFeedbackCount: true,
      },
    }),

    db.report.aggregate({
      where: {
        status: ReportStatus.FINAL,
      },

      _sum: {
        approvedThemeCount: true,
      },
    }),

    db.dataset.findMany({
      where: {
        themes: {
          some: {
            status: ThemeStatus.APPROVED,
          },
        },

        AND: [
          {
            themes: {
              none: {
                status: ThemeStatus.GENERATED,
              },
            },
          },
          {
            reports: {
              none: {
                status: ReportStatus.FINAL,
              },
            },
          },
        ],
      },

      orderBy: {
        updatedAt: "desc",
      },

      take: 5,

      select: {
        id: true,
        name: true,
        updatedAt: true,

        themes: {
          select: {
            status: true,
          },
        },
      },
    }),
  ]);

  return {
    reports,

    metrics: {
      reportCount,

      totalReportedFeedback: totalReportedFeedback._sum.totalFeedbackCount ?? 0,

      totalApprovedReportThemes:
        totalApprovedReportThemes._sum.approvedThemeCount ?? 0,

      readyDatasetCount: datasetsReadyForReport.length,
    },

    datasetsReadyForReport,
  };
}

export type ReportsPageData = Awaited<ReturnType<typeof getReportsPageData>>;
