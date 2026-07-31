import Papa from "papaparse";

import {
  MAX_CSV_ROWS,
  MIN_CSV_ROWS,
  REQUIRED_CSV_HEADERS,
} from "@/lib/csv/constants";
import {
  normalizeCsvRow,
  normalizeHeader,
  resolveCanonicalHeader,
} from "@/lib/csv/normalize";
import { normalizedFeedbackRowSchema } from "@/lib/csv/schemas";
import type {
  CsvParseResult,
  CsvRowError,
  RawCsvRow,
  ValidatedFeedbackRow,
} from "@/lib/csv/types";

export function parseFeedbackCsv(csvText: string): CsvParseResult {
  const parsed = Papa.parse<RawCsvRow>(csvText, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (header) => header.trim(),
  });

  const originalHeaders = parsed.meta.fields ?? [];

  const normalizedHeaders = originalHeaders.map((header) => {
    return resolveCanonicalHeader(header) ?? normalizeHeader(header);
  });

  const parserErrors: CsvRowError[] = parsed.errors.map((error) => ({
    rowNumber: typeof error.row === "number" ? error.row + 2 : 0,
    message: `CSV parsing error: ${error.message}`,
  }));

  const headerErrors = validateHeaders(originalHeaders);

  if (headerErrors.length > 0) {
    return {
      headers: originalHeaders,
      normalizedHeaders,
      validRows: [],
      invalidRows: headerErrors,
      parserErrors,
      totalRows: parsed.data.length,
      isValid: false,
    };
  }

  const validRows: ValidatedFeedbackRow[] = [];
  const invalidRows: CsvRowError[] = [];

  parsed.data.forEach((rawRow, index) => {
    const rowNumber = index + 2;
    const normalizedRow = normalizeCsvRow(rawRow);
    const validationResult =
      normalizedFeedbackRowSchema.safeParse(normalizedRow);

    if (!validationResult.success) {
      for (const issue of validationResult.error.issues) {
        invalidRows.push({
          rowNumber,
          field: typeof issue.path[0] === "string" ? issue.path[0] : undefined,
          message: issue.message,
          rawRow,
        });
      }

      return;
    }

    const value = validationResult.data;

    validRows.push({
      rowNumber,
      referenceId: createFeedbackReferenceId(index + 1),
      feedbackText: value.feedbackText,
      source: normalizeCategoryValue(value.source),
      userType: normalizeCategoryValue(value.userType),
      productArea: normalizeCategoryValue(value.productArea),
      feedbackDate: value.date,
      rating: value.rating,
    });
  });

  if (parsed.data.length < MIN_CSV_ROWS) {
    invalidRows.push({
      rowNumber: 0,
      message: `The CSV must contain at least ${MIN_CSV_ROWS} feedback rows.`,
    });
  }

  if (parsed.data.length > MAX_CSV_ROWS) {
    invalidRows.push({
      rowNumber: 0,
      message: `The CSV cannot contain more than ${MAX_CSV_ROWS} feedback rows.`,
    });
  }

  const allErrors = [...parserErrors, ...invalidRows];

  return {
    headers: originalHeaders,
    normalizedHeaders,
    validRows,
    invalidRows,
    parserErrors,
    totalRows: parsed.data.length,
    isValid: allErrors.length === 0 && validRows.length >= MIN_CSV_ROWS,
  };
}

function validateHeaders(headers: string[]): CsvRowError[] {
  if (headers.length === 0) {
    return [
      {
        rowNumber: 1,
        message: "The CSV does not contain a header row.",
      },
    ];
  }

  const canonicalHeaders = headers
    .map(resolveCanonicalHeader)
    .filter((header): header is NonNullable<typeof header> => Boolean(header));

  const headerErrors: CsvRowError[] = [];

  for (const requiredHeader of REQUIRED_CSV_HEADERS) {
    if (!canonicalHeaders.includes(requiredHeader)) {
      headerErrors.push({
        rowNumber: 1,
        field: requiredHeader,
        message: `Required column "${requiredHeader}" is missing.`,
      });
    }
  }

  const duplicateHeaders = canonicalHeaders.filter(
    (header, index) => canonicalHeaders.indexOf(header) !== index,
  );

  for (const duplicateHeader of new Set(duplicateHeaders)) {
    headerErrors.push({
      rowNumber: 1,
      field: duplicateHeader,
      message: `Multiple columns resolve to "${duplicateHeader}". Keep only one.`,
    });
  }

  return headerErrors;
}

function createFeedbackReferenceId(position: number): string {
  return `FB-${String(position).padStart(3, "0")}`;
}

function normalizeCategoryValue(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}
