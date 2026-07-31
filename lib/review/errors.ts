export class ThemeNotFoundError extends Error {
  constructor(themeId: string) {
    super(`Theme ${themeId} was not found.`);
    this.name = "ThemeNotFoundError";
  }
}

export class InvalidThemeReviewError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidThemeReviewError";
  }
}

export class DatasetReviewConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatasetReviewConflictError";
  }
}

export class ReportCreationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReportCreationError";
  }
}
