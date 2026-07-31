import type { AiThemeOutput } from "@/lib/ai/schemas";

export class AiOutputQualityError extends Error {
  constructor(
    message: string,
    public readonly themeName: string,
  ) {
    super(message);
    this.name = "AiOutputQualityError";
  }
}

export function validateThemeOutputQuality(theme: AiThemeOutput): void {
  validateThemeName(theme.name);
  validateDistinctProblemFields(theme);
}

function validateThemeName(name: string): void {
  const normalizedName = name.trim();

  const looksLikeSlug =
    normalizedName.includes("_") ||
    normalizedName.startsWith("theme-") ||
    /^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(normalizedName);

  if (looksLikeSlug) {
    throw new AiOutputQualityError(
      `Theme name must be human-readable: ${normalizedName}`,
      normalizedName,
    );
  }
}

function validateDistinctProblemFields(theme: AiThemeOutput): void {
  const recurringProblem = normalizeText(theme.recurringProblem);

  const problemStatement = normalizeText(theme.proposedProblemStatement);

  if (recurringProblem === problemStatement) {
    throw new AiOutputQualityError(
      `Theme "${theme.name}" has identical recurring-problem and problem-statement fields.`,
      theme.name,
    );
  }

  const similarity = calculateWordSimilarity(
    recurringProblem,
    problemStatement,
  );

  if (similarity >= 0.9) {
    throw new AiOutputQualityError(
      `Theme "${theme.name}" has excessively similar recurring-problem and problem-statement fields.`,
      theme.name,
    );
  }
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function calculateWordSimilarity(first: string, second: string): number {
  const firstWords = new Set(first.split(" "));
  const secondWords = new Set(second.split(" "));

  const intersection = [...firstWords].filter((word) => secondWords.has(word));

  const union = new Set([...firstWords, ...secondWords]);

  if (union.size === 0) {
    return 1;
  }

  return intersection.length / union.size;
}
