import { describe, expect, it } from "vitest";

import { parseFeedbackCsv } from "@/lib/csv/parser";

describe("parseFeedbackCsv", () => {
  it("accepts a valid feedback CSV", () => {
    const csv = [
      "feedback_text,source,user_type,product_area,date,rating",
      '"Checkout is slow",support,business,checkout,2026-07-01,2',
      '"Invoices are hidden",email,admin,billing,2026-07-02,3',
      '"Too many notifications",survey,end user,notifications,2026-07-03,2',
    ].join("\n");

    const result = parseFeedbackCsv(csv);

    expect(result.isValid).toBe(true);
    expect(result.validRows).toHaveLength(3);
    expect(result.invalidRows).toHaveLength(0);
    expect(result.validRows[0]?.referenceId).toBe("FB-001");
  });

  it("rejects a missing required header", () => {
    const csv = [
      "feedback_text,source,user_type,date",
      '"Checkout is slow",support,business,2026-07-01',
      '"Invoices are hidden",email,admin,2026-07-02',
      '"Too many notifications",survey,end user,2026-07-03',
    ].join("\n");

    const result = parseFeedbackCsv(csv);

    expect(result.isValid).toBe(false);
    expect(
      result.invalidRows.some((error) => error.field === "product_area"),
    ).toBe(true);
  });

  it("rejects an invalid calendar date", () => {
    const csv = [
      "feedback_text,source,user_type,product_area,date,rating",
      '"Checkout is slow",support,business,checkout,2026-02-30,2',
      '"Invoices are hidden",email,admin,billing,2026-07-02,3',
      '"Too many notifications",survey,end user,notifications,2026-07-03,2',
    ].join("\n");

    const result = parseFeedbackCsv(csv);

    expect(result.isValid).toBe(false);
    expect(
      result.invalidRows.some((error) =>
        error.message.includes("valid calendar date"),
      ),
    ).toBe(true);
  });

  it("accepts an empty optional rating", () => {
    const csv = [
      "feedback_text,source,user_type,product_area,date,rating",
      '"Checkout is slow",support,business,checkout,2026-07-01,',
      '"Invoices are hidden",email,admin,billing,2026-07-02,',
      '"Too many notifications",survey,end user,notifications,2026-07-03,',
    ].join("\n");

    const result = parseFeedbackCsv(csv);

    expect(result.isValid).toBe(true);
    expect(result.validRows[0]?.rating).toBeNull();
  });

  it("normalizes category values", () => {
    const csv = [
      "feedback_text,source,user_type,product_area,date,rating",
      '"Checkout is slow",SUPPORT,Business,Checkout,2026-07-01,2',
      '"Invoices are hidden",Email,ADMIN,Billing,2026-07-02,3',
      '"Too many notifications",Survey,End User,Notifications,2026-07-03,2',
    ].join("\n");

    const result = parseFeedbackCsv(csv);

    expect(result.isValid).toBe(true);
    expect(result.validRows[0]?.source).toBe("support");
    expect(result.validRows[0]?.userType).toBe("business");
    expect(result.validRows[0]?.productArea).toBe("checkout");
  });

  it("requires at least three feedback rows", () => {
    const csv = [
      "feedback_text,source,user_type,product_area,date,rating",
      '"Checkout is slow",support,business,checkout,2026-07-01,2',
    ].join("\n");

    const result = parseFeedbackCsv(csv);

    expect(result.isValid).toBe(false);
    expect(
      result.invalidRows.some((error) => error.message.includes("at least 3")),
    ).toBe(true);
  });
});
