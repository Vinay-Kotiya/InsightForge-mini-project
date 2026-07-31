import { describe, expect, it } from "vitest";

import { calculateReviewSummary } from "@/lib/review/review-summary";

describe("calculateReviewSummary", () => {
  it("calculates review counts and percentage", () => {
    const result = calculateReviewSummary([
      { status: "GENERATED" },
      { status: "APPROVED" },
      { status: "APPROVED" },
      { status: "REJECTED" },
      { status: "ARCHIVED" },
    ]);

    expect(result.generated).toBe(1);
    expect(result.approved).toBe(2);
    expect(result.rejected).toBe(1);
    expect(result.archived).toBe(1);
    expect(result.activeThemeCount).toBe(4);
    expect(result.reviewedThemeCount).toBe(3);
    expect(result.reviewPercentage).toBe(75);
    expect(result.canCreateReport).toBe(false);
  });

  it("allows report creation after all active themes are reviewed", () => {
    const result = calculateReviewSummary([
      { status: "APPROVED" },
      { status: "REJECTED" },
      { status: "ARCHIVED" },
    ]);

    expect(result.reviewPercentage).toBe(100);
    expect(result.isReviewComplete).toBe(true);
    expect(result.canCreateReport).toBe(true);
  });

  it("requires at least one approved theme", () => {
    const result = calculateReviewSummary([
      { status: "REJECTED" },
      { status: "REJECTED" },
    ]);

    expect(result.isReviewComplete).toBe(true);
    expect(result.canCreateReport).toBe(false);
  });
});
