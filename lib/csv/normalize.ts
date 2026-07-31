import type {
  CanonicalCsvHeader,
  NormalizedCsvRow,
  RawCsvRow,
} from "@/lib/csv/types";

const HEADER_ALIASES: Record<string, CanonicalCsvHeader> = {
  feedback_text: "feedback_text",
  "feedback text": "feedback_text",
  feedback: "feedback_text",
  comment: "feedback_text",
  comments: "feedback_text",

  source: "source",
  channel: "source",
  feedback_source: "source",
  "feedback source": "source",

  user_type: "user_type",
  "user type": "user_type",
  usertype: "user_type",
  customer_type: "user_type",
  "customer type": "user_type",

  product_area: "product_area",
  "product area": "product_area",
  productarea: "product_area",
  area: "product_area",
  module: "product_area",

  date: "date",
  feedback_date: "date",
  "feedback date": "date",
  created_at: "date",

  rating: "rating",
  score: "rating",
  stars: "rating",
};

export function normalizeHeader(header: string): string {
  return header
    .trim()
    .toLowerCase()
    .replace(/\uFEFF/g, "")
    .replace(/[-]+/g, "_")
    .replace(/\s+/g, " ");
}

export function resolveCanonicalHeader(
  header: string,
): CanonicalCsvHeader | null {
  const normalizedHeader = normalizeHeader(header);

  return (
    HEADER_ALIASES[normalizedHeader] ??
    HEADER_ALIASES[normalizedHeader.replace(/\s+/g, "_")] ??
    null
  );
}

export function normalizeCsvRow(rawRow: RawCsvRow): NormalizedCsvRow {
  const normalizedValues: Partial<Record<CanonicalCsvHeader, unknown>> = {};

  for (const [originalHeader, value] of Object.entries(rawRow)) {
    const canonicalHeader = resolveCanonicalHeader(originalHeader);

    if (canonicalHeader) {
      normalizedValues[canonicalHeader] = value;
    }
  }

  return {
    feedbackText: stringifyValue(normalizedValues.feedback_text),
    source: stringifyValue(normalizedValues.source),
    userType: stringifyValue(normalizedValues.user_type),
    productArea: stringifyValue(normalizedValues.product_area),
    date: stringifyValue(normalizedValues.date),
    rating:
      normalizedValues.rating === undefined ||
      normalizedValues.rating === null ||
      stringifyValue(normalizedValues.rating) === ""
        ? null
        : Number(normalizedValues.rating) || null,
  };
}

function stringifyValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value).trim();
}
