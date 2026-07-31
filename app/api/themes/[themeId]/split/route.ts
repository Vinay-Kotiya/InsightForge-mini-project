import { NextResponse } from "next/server";

import {
  InvalidThemeReviewError,
  ThemeNotFoundError,
} from "@/lib/review/errors";
import { splitThemeSchema } from "@/lib/review/schemas";
import { splitTheme } from "@/services/theme-review.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    themeId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const { themeId } = await context.params;
    const body = await request.json();

    const validation = splitThemeSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid split configuration.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const themes = await splitTheme(themeId, validation.data);

    return NextResponse.json(
      {
        success: true,
        message: "Theme split successfully.",
        data: {
          themes,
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

    console.error("Theme split failed", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to split the theme.",
      },
      { status: 500 },
    );
  }
}
