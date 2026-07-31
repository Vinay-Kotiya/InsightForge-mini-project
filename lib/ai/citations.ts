import type { AiThemeOutput } from "@/lib/ai/schemas";
import type {
  HistoricalThemeInput,
  SynthesisFeedbackInput,
  VerifiedTheme,
} from "@/lib/synthesis/types";
// import { classifyPattern } from "../synthesis/pattern-classification";
import { classifyPattern } from "@/lib/synthesis/pattern-classification";
import { validateThemeOutputQuality } from "@/lib/ai/output-quality";
type VerifyThemeInput = {
  aiTheme: AiThemeOutput;
  feedbackItems: SynthesisFeedbackInput[];
  historicalThemes: HistoricalThemeInput[];
};

export function verifyGeneratedTheme({
  aiTheme,
  feedbackItems,
  historicalThemes,
}: VerifyThemeInput): VerifiedTheme {
  const feedbackByReferenceId = new Map(
    feedbackItems.map((feedback) => [feedback.referenceId, feedback]),
  );

  const historicalThemeIds = new Set(historicalThemes.map((theme) => theme.id));

  const uniqueReferenceIds = [...new Set(aiTheme.citedFeedbackReferenceIds)];

  const invalidReferenceIds = uniqueReferenceIds.filter(
    (referenceId) => !feedbackByReferenceId.has(referenceId),
  );

  if (invalidReferenceIds.length > 0) {
    throw new CitationVerificationError(
      `The model cited unknown feedback references: ${invalidReferenceIds.join(", ")}`,
      invalidReferenceIds,
    );
  }

  const invalidHistoricalThemeIds = aiTheme.relatedHistoricalThemeIds.filter(
    (historicalThemeId) => !historicalThemeIds.has(historicalThemeId),
  );

  if (invalidHistoricalThemeIds.length > 0) {
    throw new HistoricalCitationVerificationError(
      `The model cited unknown historical themes: ${invalidHistoricalThemeIds.join(", ")}`,
      invalidHistoricalThemeIds,
    );
  }

  const citedFeedbackItemIds = uniqueReferenceIds.map((referenceId) => {
    const feedback = feedbackByReferenceId.get(referenceId);

    if (!feedback) {
      throw new CitationVerificationError(
        `Feedback reference ${referenceId} could not be resolved.`,
        [referenceId],
      );
    }

    return feedback.id;
  });

  return {
    name: aiTheme.name,
    summary: aiTheme.summary,
    recurringProblem: aiTheme.recurringProblem,
    proposedProblemStatement: aiTheme.proposedProblemStatement,
    citedFeedbackReferenceIds: uniqueReferenceIds,
    citedFeedbackItemIds,
    relatedHistoricalThemeIds: [...new Set(aiTheme.relatedHistoricalThemeIds)],
    historicalComparisonSummary: aiTheme.historicalComparisonSummary,
    patternType: classifyPattern(uniqueReferenceIds.length),
  };
}

// export function verifyAllGeneratedThemes(
//   aiThemes: AiThemeOutput[],
//   feedbackItems: SynthesisFeedbackInput[],
//   historicalThemes: HistoricalThemeInput[],
// ): VerifiedTheme[] {
//   return aiThemes.map((aiTheme) =>
//     verifyGeneratedTheme({
//       aiTheme,
//       feedbackItems,
//       historicalThemes,
//     }),
//   );
// }
export function verifyAllGeneratedThemes(
  aiThemes: AiThemeOutput[],
  feedbackItems: SynthesisFeedbackInput[],
  historicalThemes: HistoricalThemeInput[],
): VerifiedTheme[] {
  return aiThemes.map((aiTheme) => {
    validateThemeOutputQuality(aiTheme);

    return verifyGeneratedTheme({
      aiTheme,
      feedbackItems,
      historicalThemes,
    });
  });
}

export class CitationVerificationError extends Error {
  constructor(
    message: string,
    public readonly invalidReferenceIds: string[],
  ) {
    super(message);
    this.name = "CitationVerificationError";
  }
}

export class HistoricalCitationVerificationError extends Error {
  constructor(
    message: string,
    public readonly invalidHistoricalThemeIds: string[],
  ) {
    super(message);
    this.name = "HistoricalCitationVerificationError";
  }
}
