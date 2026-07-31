import { NextResponse } from "next/server";

import {
  InvalidThemeReviewError,
  ThemeNotFoundError,
} from "@/lib/review/errors";
import { mergeThemesSchema } from "@/lib/review/schemas";
import { mergeThemes } from "@/services/theme-review.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    datasetId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const { datasetId } = await context.params;
    const body = await request.json();

    const validation = mergeThemesSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid merge configuration.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const mergedTheme = await mergeThemes(datasetId, validation.data);

    return NextResponse.json(
      {
        success: true,
        message: "Themes merged successfully.",
        data: {
          theme: mergedTheme,
        },
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    if (error instanceof ThemeNotFoundError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 404 },
      );
    }

    if (error instanceof InvalidThemeReviewError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 409 },
      );
    }

    console.error("Theme merge failed", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to merge themes.",
      },
      { status: 500 },
    );
  }
}
