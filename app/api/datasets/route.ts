import { NextResponse } from "next/server";

import {
  CSV_ACCEPTED_MIME_TYPES,
  MAX_CSV_FILE_SIZE_BYTES,
} from "@/lib/csv/constants";
import { parseFeedbackCsv } from "@/lib/csv/parser";
import { datasetMetadataSchema } from "@/lib/csv/schemas";
import {
  createDatasetWithFeedback,
  getDatasets,
} from "@/services/dataset.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const datasets = await getDatasets();

    return NextResponse.json({
      success: true,
      data: datasets,
    });
  } catch (error: unknown) {
    console.error("Failed to retrieve datasets", {
      error: serializeError(error),
    });

    return NextResponse.json(
      {
        success: false,
        message: "Datasets could not be retrieved.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const fileValue = formData.get("file");
    const datasetNameValue = formData.get("name");

    if (!(fileValue instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          message: "A CSV file is required.",
        },
        { status: 400 },
      );
    }

    const metadataResult = datasetMetadataSchema.safeParse({
      name: typeof datasetNameValue === "string" ? datasetNameValue : "",
    });

    if (!metadataResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Dataset information is invalid.",
          errors: metadataResult.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const fileValidationError = validateCsvFile(fileValue);

    if (fileValidationError) {
      return NextResponse.json(
        {
          success: false,
          message: fileValidationError,
        },
        { status: 400 },
      );
    }

    const csvText = await fileValue.text();
    const parsedCsv = parseFeedbackCsv(csvText);

    if (!parsedCsv.isValid) {
      return NextResponse.json(
        {
          success: false,
          message: "The CSV contains validation errors and was not saved.",
          validation: parsedCsv,
        },
        { status: 422 },
      );
    }

    const dataset = await createDatasetWithFeedback({
      name: metadataResult.data.name,
      originalFileName: fileValue.name,
      rows: parsedCsv.validRows,
    });

    console.info("Dataset created", {
      datasetId: dataset.id,
      originalFileName: dataset.originalFileName,
      feedbackCount: dataset._count.feedbackItems,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Dataset uploaded successfully.",
        data: {
          dataset,
        },
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    console.error("Dataset upload failed", {
      error: serializeError(error),
    });

    return NextResponse.json(
      {
        success: false,
        message:
          "The dataset could not be saved because of an unexpected server error.",
      },
      { status: 500 },
    );
  }
}

function validateCsvFile(file: File): string | null {
  if (!file.name.toLowerCase().endsWith(".csv")) {
    return "Only CSV files are supported.";
  }

  if (file.size === 0) {
    return "The selected CSV file is empty.";
  }

  if (file.size > MAX_CSV_FILE_SIZE_BYTES) {
    return "The CSV file cannot exceed 2 MB.";
  }

  if (
    file.type &&
    !CSV_ACCEPTED_MIME_TYPES.includes(
      file.type as (typeof CSV_ACCEPTED_MIME_TYPES)[number],
    )
  ) {
    return `Unsupported file type: ${file.type}.`;
  }

  return null;
}

function serializeError(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    };
  }

  return {
    message: "Unknown error",
  };
}
