import { NextResponse } from "next/server";

import {
  DatasetAlreadyProcessingError,
  DatasetNotFoundError,
  DatasetNotReadyError,
  synthesizeDataset,
} from "@/services/synthesis.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

type SynthesisRouteContext = {
  params: Promise<{
    datasetId: string;
  }>;
};

export async function POST(_request: Request, context: SynthesisRouteContext) {
  try {
    const { datasetId } = await context.params;

    const result = await synthesizeDataset(datasetId);

    return NextResponse.json(
      {
        success: true,
        message: "Feedback synthesis completed successfully.",
        data: {
          datasetId: result.datasetId,
          workflowRunId: result.workflowRunId,
          metrics: result.metrics,
          themeCount: result.themes.length,
        },
      },
      { status: 200 },
    );
  } catch (error: unknown) {
    if (error instanceof DatasetNotFoundError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 404 },
      );
    }

    if (
      error instanceof DatasetNotReadyError ||
      error instanceof DatasetAlreadyProcessingError
    ) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 409 },
      );
    }

    console.error("Synthesis endpoint failed", {
      error:
        error instanceof Error
          ? {
              name: error.name,
              message: error.message,
            }
          : {
              message: "Unknown synthesis error",
            },
    });

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? getPublicSynthesisErrorMessage(error)
            : "The synthesis workflow failed.",
      },
      { status: 500 },
    );
    // return NextResponse.json(
    //   {
    //     success: false,
    //     message:
    //       "The synthesis workflow failed. Review the workflow logs for details.",
    //   },
    //   { status: 500 },
    // );
  }
}

function getPublicSynthesisErrorMessage(error: Error): string {
  const message = error.message.toLowerCase();

  if (message.includes("quota") || message.includes("credits")) {
    return "The AI provider has no available quota or credits.";
  }

  if (message.includes("rate limit") || message.includes("429")) {
    return "The free AI provider rate limit has been reached. Try again later.";
  }

  if (
    message.includes("api key") ||
    message.includes("unauthorized") ||
    message.includes("401")
  ) {
    return "The AI provider configuration is invalid.";
  }

  if (message.includes("structured") || message.includes("response format")) {
    return "The selected model could not produce the required structured output.";
  }

  return "The synthesis workflow failed. Review the workflow logs for details.";
}
