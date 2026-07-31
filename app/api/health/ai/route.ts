import { generateText } from "ai";

import { synthesisModel } from "@/lib/ai/provider";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET() {
  try {
    const result = await generateText({
      model: synthesisModel,
      prompt: 'Return exactly the text: "AI provider connected"',
      maxOutputTokens: 20,
      maxRetries: 0,
    });

    return Response.json({
      status: "healthy",
      provider: "openrouter",
      response: result.text,
    });
  } catch (error: unknown) {
    console.error("AI health check failed", {
      error: error instanceof Error ? error.message : "Unknown error",
    });

    return Response.json(
      {
        status: "unhealthy",
        provider: "openrouter",
        message: "The AI provider is currently unavailable.",
      },
      {
        status: 503,
      },
    );
  }
}
