import { NextResponse } from "next/server";

import { renameThemeSchema } from "@/lib/review/schemas";
import {
  InvalidThemeReviewError,
  ThemeNotFoundError,
} from "@/lib/review/errors";
import { renameTheme } from "@/services/theme-review.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    themeId: string;
  }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { themeId } = await context.params;
    const body = await request.json();

    const validation = renameThemeSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid theme name.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const theme = await renameTheme(themeId, validation.data.name);

    return NextResponse.json({
      success: true,
      message: "Theme renamed successfully.",
      data: {
        theme,
      },
    });
  } catch (error: unknown) {
    return handleReviewRouteError(error);
  }
}

function handleReviewRouteError(error: unknown) {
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

  console.error("Rename theme failed", error);

  return NextResponse.json(
    {
      success: false,
      message: "Unable to rename the theme.",
    },
    { status: 500 },
  );
}
