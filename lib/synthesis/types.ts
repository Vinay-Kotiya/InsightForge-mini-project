import type { PatternType } from "@/lib/generated/prisma/enums";

export type SynthesisFeedbackInput = {
  id: string;
  referenceId: string;
  feedbackText: string;
  source: string;
  userType: string;
  productArea: string;
  feedbackDate: Date;
  rating: number | null;
};

export type HistoricalThemeInput = {
  id: string;
  title: string;
  description: string;
  productArea: string;
  noteDate: Date;
};

export type VerifiedTheme = {
  name: string;
  summary: string;
  recurringProblem: string;
  proposedProblemStatement: string;
  citedFeedbackReferenceIds: string[];
  citedFeedbackItemIds: string[];
  relatedHistoricalThemeIds: string[];
  historicalComparisonSummary: string | null;
  patternType: PatternType;
};
