import "server-only";

import { generateText, Output } from "ai";

import { buildSynthesisPrompt } from "@/lib/ai/prompt";
import { synthesisModel } from "@/lib/ai/provider";
import {
  aiSynthesisOutputSchema,
  type AiSynthesisOutput,
} from "@/lib/ai/schemas";
import type {
  HistoricalThemeInput,
  SynthesisFeedbackInput,
} from "@/lib/synthesis/types";

type GenerateSynthesisInput = {
  feedbackItems: SynthesisFeedbackInput[];
  historicalThemes: HistoricalThemeInput[];
};

export async function generateSynthesis({
  feedbackItems,
  historicalThemes,
}: GenerateSynthesisInput): Promise<AiSynthesisOutput> {
  const prompt = buildSynthesisPrompt({
    feedbackItems,
    historicalThemes,
  });

  const result = await generateText({
    model: synthesisModel,

    output: Output.object({
      schema: aiSynthesisOutputSchema,
    }),

    system:
      "You are a product-research synthesis assistant. Follow the supplied evidence and output schema exactly.",

    prompt,

    temperature: 0.1,

    // Avoid three repeated requests when a free model is unavailable.
    maxRetries: 1,
  });

  if (!result.output) {
    throw new Error("OpenRouter returned no structured synthesis output.");
  }

  return result.output;
}

// import "server-only";

// import { generateText, Output } from "ai";

// import {
//   aiSynthesisOutputSchema,
//   type AiSynthesisOutput,
// } from "@/lib/ai/schemas";
// import { buildSynthesisPrompt } from "@/lib/ai/prompt";
// import { synthesisModel } from "@/lib/ai/provider";
// import type {
//   HistoricalThemeInput,
//   SynthesisFeedbackInput,
// } from "@/lib/synthesis/types";

// type GenerateSynthesisInput = {
//   feedbackItems: SynthesisFeedbackInput[];
//   historicalThemes: HistoricalThemeInput[];
// };

// export async function generateSynthesis({
//   feedbackItems,
//   historicalThemes,
// }: GenerateSynthesisInput): Promise<AiSynthesisOutput> {
//   const prompt = buildSynthesisPrompt({
//     feedbackItems,
//     historicalThemes,
//   });

//   const result = await generateText({
//     model: synthesisModel,

//     output: Output.object({
//       schema: aiSynthesisOutputSchema,
//     }),

//     system:
//       "You are a product-research synthesis assistant. Follow the supplied evidence and output schema exactly.",

//     prompt,

//     temperature: 0.1,
//   });

//   if (!result.output) {
//     throw new Error("The AI provider returned no structured synthesis output.");
//   }
//   console.log(
//     "Synthesis Output :=================================================>",
//     result.output,
//   );
//   return result.output;
// }
