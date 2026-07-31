export const MAX_CSV_FILE_SIZE_BYTES = 2 * 1024 * 1024;
export const MAX_CSV_ROWS = 500;
export const MIN_CSV_ROWS = 3;

export const CANONICAL_CSV_HEADERS = [
  "feedback_text",
  "source",
  "user_type",
  "product_area",
  "date",
  "rating",
] as const;

export const REQUIRED_CSV_HEADERS = [
  "feedback_text",
  "source",
  "user_type",
  "product_area",
  "date",
] as const;

export const CSV_ACCEPTED_MIME_TYPES = [
  "text/csv",
  "application/csv",
  "application/vnd.ms-excel",
  "text/plain",
] as const;
