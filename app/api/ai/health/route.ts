import { generateText } from "ai";
import { NextResponse } from "next/server";

import { synthesisModel } from "@/lib/ai/provider";
import { serverEnv } from "@/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await generateText({
      model: synthesisModel,
      prompt: 'Reply with exactly: "OpenRouter connection working"',
      maxOutputTokens: 20,
      maxRetries: 0,
    });

    console.log("AI synthesis Health check result:", result);
    return NextResponse.json({
      success: true,
      provider: serverEnv.AI_PROVIDER,
      configuredModel: serverEnv.AI_MODEL,
      response: result.text,
    });
  } catch (error: unknown) {
    console.error("AI health check failed", error);

    return NextResponse.json(
      {
        success: false,
        provider: serverEnv.AI_PROVIDER,
        configuredModel: serverEnv.AI_MODEL,
        message:
          error instanceof Error ? error.message : "Unknown AI provider error",
      },
      {
        status: 500,
      },
    );
  }
}
