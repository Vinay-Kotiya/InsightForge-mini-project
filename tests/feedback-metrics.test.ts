import { describe, expect, it } from "vitest";

import { calculateFeedbackMetrics } from "@/lib/analytics/feedback-metrics";

const feedbackItems = [
  {
    id: "1",
    referenceId: "FB-001",
    feedbackText: "Checkout is slow.",
    source: "support",
    userType: "business",
    productArea: "checkout",
    feedbackDate: new Date("2026-06-01"),
    rating: 2,
  },
  {
    id: "2",
    referenceId: "FB-002",
    feedbackText: "Checkout freezes.",
    source: "support",
    userType: "business",
    productArea: "checkout",
    feedbackDate: new Date("2026-06-02"),
    rating: 4,
  },
  {
    id: "3",
    referenceId: "FB-003",
    feedbackText: "Invoices are hidden.",
    source: "email",
    userType: "admin",
    productArea: "billing",
    feedbackDate: new Date("2026-07-01"),
    rating: null,
  },
];

describe("calculateFeedbackMetrics", () => {
  it("calculates total feedback", () => {
    const metrics = calculateFeedbackMetrics(feedbackItems);

    expect(metrics.totalFeedback).toBe(3);
  });

  it("calculates source distribution", () => {
    const metrics = calculateFeedbackMetrics(feedbackItems);

    expect(metrics.sourceDistribution[0]).toEqual({
      label: "support",
      count: 2,
      percentage: 66.67,
    });
  });

  it("calculates monthly frequency", () => {
    const metrics = calculateFeedbackMetrics(feedbackItems);

    expect(metrics.frequencyOverTime).toEqual([
      {
        period: "2026-06",
        count: 2,
      },
      {
        period: "2026-07",
        count: 1,
      },
    ]);
  });

  it("ignores missing ratings", () => {
    const metrics = calculateFeedbackMetrics(feedbackItems);

    expect(metrics.rating).toEqual({
      ratedFeedbackCount: 2,
      averageRating: 3,
      minimumRating: 2,
      maximumRating: 4,
    });
  });
});
