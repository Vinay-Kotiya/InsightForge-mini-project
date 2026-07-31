import { NextResponse } from "next/server";

import { createReportJsonExport } from "@/lib/reports/report-export";
import { getReportById } from "@/services/report.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    reportId: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { reportId } = await context.params;

  const report = await getReportById(reportId);

  if (!report) {
    return NextResponse.json(
      {
        success: false,
        message: "Report not found.",
      },
      {
        status: 404,
      },
    );
  }

  const payload = createReportJsonExport(report);

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,

    headers: {
      "Content-Type": "application/json; charset=utf-8",

      "Content-Disposition": `attachment; filename="${createFilename(
        report.title,
      )}.json"`,

      "Cache-Control": "no-store",
    },
  });
}

function createFilename(title: string) {
  return (
    title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "insightforge-report"
  );
}

// import { NextResponse } from "next/server";

// import { getReportById } from "@/services/report.service";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// type RouteContext = {
//   params: Promise<{
//     reportId: string;
//   }>;
// };

// export async function GET(_request: Request, context: RouteContext) {
//   const { reportId } = await context.params;

//   const report = await getReportById(reportId);

//   if (!report) {
//     return NextResponse.json(
//       {
//         success: false,
//         message: "Report not found.",
//       },
//       { status: 404 },
//     );
//   }

//   const exportPayload = {
//     report: {
//       id: report.id,
//       title: report.title,
//       status: report.status,
//       createdAt: report.createdAt,
//       totalFeedbackCount: report.totalFeedbackCount,
//       approvedThemeCount: report.approvedThemeCount,
//     },

//     dataset: report.dataset,

//     themes: report.themes.map((theme) => ({
//       position: theme.position,
//       name: theme.name,
//       summary: theme.summary,
//       recurringProblem: theme.recurringProblem,
//       proposedProblemStatement: theme.proposedProblemStatement,
//       patternType: theme.patternType,
//       historicalComparison: theme.historicalComparison,
//       supportingFeedbackCount: theme.supportingFeedbackCount,

//       citations: theme.feedbackCitations.map((citation) => ({
//         referenceId: citation.referenceId,
//         feedbackText: citation.feedbackText,
//         source: citation.source,
//         userType: citation.userType,
//         productArea: citation.productArea,
//         feedbackDate: citation.feedbackDate,
//         rating: citation.rating,
//       })),
//     })),
//   };

//   const filename = createFilename(report.title);

//   return new NextResponse(JSON.stringify(exportPayload, null, 2), {
//     status: 200,
//     headers: {
//       "Content-Type": "application/json; charset=utf-8",
//       "Content-Disposition": `attachment; filename="${filename}.json"`,
//       "Cache-Control": "no-store",
//     },
//   });
// }

// function createFilename(title: string) {
//   const normalized = title
//     .trim()
//     .toLowerCase()
//     .replace(/[^a-z0-9]+/g, "-")
//     .replace(/^-+|-+$/g, "");

//   return normalized || "insightforge-report";
// }
