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
