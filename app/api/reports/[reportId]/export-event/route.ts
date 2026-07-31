import { NextResponse } from "next/server";

import { ReviewActionType } from "@/lib/generated/prisma/enums";
import { db } from "@/lib/db";

type RouteContext = {
  params: Promise<{
    reportId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  const { reportId } = await context.params;

  const body = (await request.json()) as {
    format?: unknown;
  };

  const format = typeof body.format === "string" ? body.format : null;

  if (!format || !["PRINT", "JSON", "CSV"].includes(format)) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid export format.",
      },
      { status: 400 },
    );
  }

  const report = await db.report.findUnique({
    where: {
      id: reportId,
    },
    select: {
      id: true,
      title: true,
      datasetId: true,
    },
  });

  if (!report) {
    return NextResponse.json(
      {
        success: false,
        message: "Report not found.",
      },
      { status: 404 },
    );
  }

  await db.themeReviewEvent.create({
    data: {
      datasetId: report.datasetId,
      action: ReviewActionType.REPORT_EXPORTED,
      metadata: {
        reportId: report.id,
        reportTitle: report.title,
        format,
      },
    },
  });

  return NextResponse.json({
    success: true,
  });
}
