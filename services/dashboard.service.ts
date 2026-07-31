import "server-only";

import {
  ReportStatus,
  ThemeStatus,
  WorkflowStatus,
} from "@/lib/generated/prisma/enums";
import { db } from "@/lib/db";

const RECENT_ITEM_LIMIT = 5;

export async function getDashboardData() {
  const [
    datasetCount,
    feedbackCount,
    themeCount,
    historicalThemeCount,
    finalReportCount,
    pendingThemeCount,
    approvedThemeCount,
    rejectedThemeCount,
    failedWorkflowCount,
    recentDatasets,
    recentReports,
    reviewQueue,
  ] = await Promise.all([
    db.dataset.count(),

    db.feedbackItem.count(),

    db.theme.count({
      where: {
        status: {
          not: ThemeStatus.ARCHIVED,
        },
      },
    }),

    db.historicalTheme.count(),

    db.report.count({
      where: {
        status: ReportStatus.FINAL,
      },
    }),

    db.theme.count({
      where: {
        status: ThemeStatus.GENERATED,
      },
    }),

    db.theme.count({
      where: {
        status: ThemeStatus.APPROVED,
      },
    }),

    db.theme.count({
      where: {
        status: ThemeStatus.REJECTED,
      },
    }),

    db.workflowRun.count({
      where: {
        status: WorkflowStatus.FAILED,
      },
    }),

    db.dataset.findMany({
      orderBy: {
        updatedAt: "desc",
      },
      take: RECENT_ITEM_LIMIT,

      select: {
        id: true,
        name: true,
        originalFileName: true,
        status: true,
        createdAt: true,
        updatedAt: true,

        _count: {
          select: {
            feedbackItems: true,
            themes: true,
            reports: true,
          },
        },

        themes: {
          select: {
            status: true,
          },
        },

        workflowRuns: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1,

          select: {
            id: true,
            status: true,
            createdAt: true,
          },
        },
      },
    }),

    db.report.findMany({
      where: {
        status: ReportStatus.FINAL,
      },

      orderBy: {
        createdAt: "desc",
      },

      take: RECENT_ITEM_LIMIT,

      select: {
        id: true,
        title: true,
        status: true,
        approvedThemeCount: true,
        totalFeedbackCount: true,
        createdAt: true,

        dataset: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),

    db.dataset.findMany({
      where: {
        themes: {
          some: {
            status: ThemeStatus.GENERATED,
          },
        },
      },

      orderBy: {
        updatedAt: "desc",
      },

      take: RECENT_ITEM_LIMIT,

      select: {
        id: true,
        name: true,
        updatedAt: true,

        themes: {
          select: {
            status: true,
          },
        },

        _count: {
          select: {
            feedbackItems: true,
          },
        },
      },
    }),
  ]);

  return {
    metrics: {
      datasetCount,
      feedbackCount,
      themeCount,
      historicalThemeCount,
      finalReportCount,
      pendingThemeCount,
      approvedThemeCount,
      rejectedThemeCount,
      failedWorkflowCount,
    },

    recentDatasets,
    recentReports,
    reviewQueue,
  };
}

export type DashboardData = Awaited<ReturnType<typeof getDashboardData>>;
