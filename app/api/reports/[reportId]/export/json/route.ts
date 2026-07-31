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
