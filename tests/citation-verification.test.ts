import { describe, expect, it } from "vitest";

import {
  CitationVerificationError,
  verifyGeneratedTheme,
} from "@/lib/ai/citations";

const feedbackItems = [
  {
    id: "feedback-1",
    referenceId: "FB-001",
    feedbackText: "Checkout is slow.",
    source: "support",
    userType: "business",
    productArea: "checkout",
    feedbackDate: new Date("2026-07-01"),
    rating: 2,
  },
  {
    id: "feedback-2",
    referenceId: "FB-002",
    feedbackText: "Payment freezes.",
    source: "email",
    userType: "business",
    productArea: "checkout",
    feedbackDate: new Date("2026-07-02"),
    rating: 2,
  },
];

const historicalThemes = [
  {
    id: "historical-checkout",
    title: "Slow checkout",
    description: "Checkout performance problems.",
    productArea: "checkout",
    noteDate: new Date("2026-01-01"),
  },
];

describe("verifyGeneratedTheme", () => {
  it("accepts existing citations", () => {
    const result = verifyGeneratedTheme({
      aiTheme: {
        name: "Checkout delays",
        summary: "Business users experience delays during checkout.",
        recurringProblem: "Checkout interactions are slow or unresponsive.",
        proposedProblemStatement:
          "Business users need to complete checkout without delays that interrupt payment completion.",
        citedFeedbackReferenceIds: ["FB-001", "FB-002"],
        relatedHistoricalThemeIds: ["historical-checkout"],
        historicalComparisonSummary:
          "This resembles the earlier checkout theme.",
      },
      feedbackItems,
      historicalThemes,
    });

    expect(result.citedFeedbackItemIds).toEqual(["feedback-1", "feedback-2"]);

    expect(result.patternType).toBe("EMERGING");
  });

  it("rejects invented feedback references", () => {
    expect(() =>
      verifyGeneratedTheme({
        aiTheme: {
          name: "Checkout delays",
          summary: "Business users experience delays during checkout.",
          recurringProblem: "Checkout interactions are slow.",
          proposedProblemStatement:
            "Business users experience interruptions while attempting to complete checkout.",
          citedFeedbackReferenceIds: ["FB-999"],
          relatedHistoricalThemeIds: [],
          historicalComparisonSummary: null,
        },
        feedbackItems,
        historicalThemes,
      }),
    ).toThrow(CitationVerificationError);
  });

  it("deduplicates repeated citations", () => {
    const result = verifyGeneratedTheme({
      aiTheme: {
        name: "Checkout delay",
        summary: "Users experience slow checkout interactions.",
        recurringProblem: "Checkout does not respond quickly.",
        proposedProblemStatement:
          "Business users experience delays while completing payments.",
        citedFeedbackReferenceIds: ["FB-001", "FB-001"],
        relatedHistoricalThemeIds: [],
        historicalComparisonSummary: null,
      },
      feedbackItems,
      historicalThemes,
    });

    expect(result.citedFeedbackReferenceIds).toEqual(["FB-001"]);
  });
});
