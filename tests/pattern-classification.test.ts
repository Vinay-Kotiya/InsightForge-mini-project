import { describe, expect, it } from "vitest";

import { PatternType } from "@/lib/generated/prisma/enums";
import { classifyPattern } from "@/lib/synthesis/pattern-classification";

describe("classifyPattern", () => {
  it("classifies one item as isolated", () => {
    expect(classifyPattern(1)).toBe(PatternType.ISOLATED);
  });

  it("classifies two items as emerging", () => {
    expect(classifyPattern(2)).toBe(PatternType.EMERGING);
  });

  it("classifies three items as emerging", () => {
    expect(classifyPattern(3)).toBe(PatternType.EMERGING);
  });

  it("classifies four items as recurring", () => {
    expect(classifyPattern(4)).toBe(PatternType.RECURRING);
  });

  it("rejects zero feedback items", () => {
    expect(() => classifyPattern(0)).toThrow();
  });
});
