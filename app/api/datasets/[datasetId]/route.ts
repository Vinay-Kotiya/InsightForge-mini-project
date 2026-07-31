import { NextResponse } from "next/server";

import { getDatasetById } from "@/services/dataset.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type DatasetRouteContext = {
  params: Promise<{
    datasetId: string;
  }>;
};

export async function GET(_request: Request, context: DatasetRouteContext) {
  try {
    const { datasetId } = await context.params;

    const dataset = await getDatasetById(datasetId);

    if (!dataset) {
      return NextResponse.json(
        {
          success: false,
          message: "Dataset not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: dataset,
    });
  } catch (error: unknown) {
    console.error("Failed to retrieve dataset", {
      error: error instanceof Error ? error.message : "Unknown error",
    });

    return NextResponse.json(
      {
        success: false,
        message: "The dataset could not be retrieved.",
      },
      { status: 500 },
    );
  }
}
