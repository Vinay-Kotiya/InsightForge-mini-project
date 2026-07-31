import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export function successResponse<T>(
  data: T,
  options?: {
    message?: string;
    status?: number;
  },
) {
  return NextResponse.json(
    {
      success: true,
      message: options?.message,
      data,
    },
    {
      status: options?.status ?? 200,
    },
  );
}

export function validationErrorResponse(
  error: ZodError,
  message = "Invalid request data.",
) {
  return NextResponse.json(
    {
      success: false,
      message,
      errors: error.flatten().fieldErrors,
    },
    {
      status: 400,
    },
  );
}

export function notFoundResponse(message: string) {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    {
      status: 404,
    },
  );
}

export function conflictResponse(message: string) {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    {
      status: 409,
    },
  );
}

export function serverErrorResponse(message = "An unexpected error occurred.") {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    {
      status: 500,
    },
  );
}
