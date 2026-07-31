export type CanonicalCsvHeader =
  | "feedback_text"
  | "source"
  | "user_type"
  | "product_area"
  | "date"
  | "rating";

export type RawCsvRow = Record<string, unknown>;

export type NormalizedCsvRow = {
  feedbackText: string;
  source: string;
  userType: string;
  productArea: string;
  date: string;
  rating: string | number | null;
};

export type ValidatedFeedbackRow = {
  rowNumber: number;
  referenceId: string;
  feedbackText: string;
  source: string;
  userType: string;
  productArea: string;
  feedbackDate: string;
  rating: number | null;
};

export type CsvRowError = {
  rowNumber: number;
  field?: string;
  message: string;
  rawRow?: RawCsvRow;
};

export type CsvParseResult = {
  headers: string[];
  normalizedHeaders: string[];
  validRows: ValidatedFeedbackRow[];
  invalidRows: CsvRowError[];
  parserErrors: CsvRowError[];
  totalRows: number;
  isValid: boolean;
};
