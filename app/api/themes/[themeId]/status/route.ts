import { NextResponse } from "next/server";

import { ThemeStatus } from "@/lib/generated/prisma/enums";
import {
  InvalidThemeReviewError,
  ThemeNotFoundError,
} from "@/lib/review/errors";
import { updateThemeStatusSchema } from "@/lib/review/schemas";
import { updateThemeReviewStatus } from "@/services/theme-review.service";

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

    const validation = updateThemeStatusSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid review status.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const status =
      validation.data.status === "APPROVED"
        ? ThemeStatus.APPROVED
        : ThemeStatus.REJECTED;

    const theme = await updateThemeReviewStatus(themeId, status);

    return NextResponse.json({
      success: true,
      message:
        status === ThemeStatus.APPROVED ? "Theme approved." : "Theme rejected.",
      data: {
        theme,
      },
    });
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

    console.error("Theme status update failed", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update theme status.",
      },
      { status: 500 },
    );
  }
}
