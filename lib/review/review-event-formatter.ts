import type { ReviewActionType } from "@/lib/generated/prisma/enums";
import type { ReviewEventWithTheme } from "@/lib/review/types";

export type FormattedReviewEvent = {
  title: string;
  description: string;
  details: string[];
  action: ReviewActionType;
};

export function formatReviewEvent(
  event: ReviewEventWithTheme,
): FormattedReviewEvent {
  switch (event.action) {
    case "RENAMED":
      return formatRenamedEvent(event);

    case "APPROVED":
      return {
        action: event.action,
        title: "Theme approved",
        description: event.theme?.name ?? "A theme was approved.",
        details: [],
      };

    case "REJECTED":
      return {
        action: event.action,
        title: "Theme rejected",
        description: event.theme?.name ?? "A theme was rejected.",
        details: [],
      };

    case "MERGED":
      return formatMergedEvent(event);

    case "SPLIT":
      return formatSplitEvent(event);

    case "REPORT_CREATED":
      return formatReportCreatedEvent(event);

    default:
      return {
        action: event.action,
        title: "Theme updated",
        description: event.theme?.name ?? "A theme was updated.",
        details: [],
      };
  }
}

function formatRenamedEvent(event: ReviewEventWithTheme): FormattedReviewEvent {
  const previousName = getStringProperty(event.previousValue, "name");

  const newName = getStringProperty(event.newValue, "name");

  return {
    action: event.action,
    title: "Theme renamed",
    description:
      previousName && newName
        ? `${previousName} → ${newName}`
        : (event.theme?.name ?? "A theme was renamed."),
    details: [],
  };
}

function formatMergedEvent(event: ReviewEventWithTheme): FormattedReviewEvent {
  const sourceThemeIds = getStringArrayProperty(
    event.metadata,
    "sourceThemeIds",
  );

  const mergedThemeId = getStringProperty(event.metadata, "mergedThemeId");

  return {
    action: event.action,
    title: "Themes merged",
    description: event.theme?.name ?? "A merged theme was created.",
    details: [
      sourceThemeIds.length > 0
        ? `${sourceThemeIds.length} source themes archived`
        : null,
      mergedThemeId ? `Merged theme ID: ${mergedThemeId}` : null,
    ].filter((value): value is string => value !== null),
  };
}

function formatSplitEvent(event: ReviewEventWithTheme): FormattedReviewEvent {
  const childThemeIds = getStringArrayProperty(event.metadata, "childThemeIds");

  return {
    action: event.action,
    title: "Theme split",
    description: event.theme?.name ?? "A source theme was split.",
    details:
      childThemeIds.length > 0
        ? [`${childThemeIds.length} child themes created`]
        : [],
  };
}

function formatReportCreatedEvent(
  event: ReviewEventWithTheme,
): FormattedReviewEvent {
  const title = getStringProperty(event.newValue, "title");

  const approvedThemeCount = getNumberProperty(
    event.newValue,
    "approvedThemeCount",
  );

  return {
    action: event.action,
    title: "Reviewed report created",
    description: title ?? "A reviewed report was created.",
    details:
      approvedThemeCount !== null
        ? [`${approvedThemeCount} approved themes included`]
        : [],
  };
}

function getRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  return value as Record<string, unknown>;
}

function getStringProperty(value: unknown, property: string): string | null {
  const record = getRecord(value);
  const result = record?.[property];

  return typeof result === "string" ? result : null;
}

function getNumberProperty(value: unknown, property: string): number | null {
  const record = getRecord(value);
  const result = record?.[property];

  return typeof result === "number" ? result : null;
}

function getStringArrayProperty(value: unknown, property: string): string[] {
  const record = getRecord(value);
  const result = record?.[property];

  if (!Array.isArray(result)) {
    return [];
  }

  return result.filter((item): item is string => typeof item === "string");
}
