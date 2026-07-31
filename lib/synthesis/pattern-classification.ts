import { PatternType } from "@/lib/generated/prisma/enums";

export function classifyPattern(feedbackCount: number): PatternType {
  if (!Number.isInteger(feedbackCount) || feedbackCount < 1) {
    throw new Error(
      "Pattern classification requires at least one feedback item.",
    );
  }

  if (feedbackCount === 1) {
    return PatternType.ISOLATED;
  }

  if (feedbackCount <= 3) {
    return PatternType.EMERGING;
  }

  return PatternType.RECURRING;
}
