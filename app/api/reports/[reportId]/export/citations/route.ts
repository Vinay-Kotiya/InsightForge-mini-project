import { createReportCitationCsv } from "@/lib/reports/report-export";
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
    return Response.json(
      {
        success: false,
        message: "Report not found.",
      },
      {
        status: 404,
      },
    );
  }

  const csv = createReportCitationCsv(report);

  return new Response(csv, {
    status: 200,

    headers: {
      "Content-Type": "text/csv; charset=utf-8",

      "Content-Disposition": `attachment; filename="report-${report.id}-citations.csv"`,

      "Cache-Control": "no-store",
    },
  });
}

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
//     return Response.json(
//       {
//         success: false,
//         message: "Report not found.",
//       },
//       { status: 404 },
//     );
//   }

//   const rows = [
//     [
//       "Theme Position",
//       "Theme Name",
//       "Pattern Type",
//       "Reference ID",
//       "Feedback Text",
//       "Source",
//       "User Type",
//       "Product Area",
//       "Feedback Date",
//       "Rating",
//     ],

//     ...report.themes.flatMap((theme) =>
//       theme.feedbackCitations.map((citation) => [
//         theme.position,
//         theme.name,
//         theme.patternType,
//         citation.referenceId,
//         citation.feedbackText,
//         citation.source,
//         citation.userType,
//         citation.productArea,
//         citation.feedbackDate.toISOString(),
//         citation.rating ?? "",
//       ]),
//     ),
//   ];

//   const csv = rows.map((row) => row.map(escapeCsvValue).join(",")).join("\n");

//   return new Response(csv, {
//     headers: {
//       "Content-Type": "text/csv; charset=utf-8",
//       "Content-Disposition": `attachment; filename="report-${report.id}-citations.csv"`,
//       "Cache-Control": "no-store",
//     },
//   });
// }

// function escapeCsvValue(value: string | number) {
//   const text = String(value);

//   if (text.includes(",") || text.includes('"') || text.includes("\n")) {
//     return `"${text.replaceAll('"', '""')}"`;
//   }

//   return text;
// }
