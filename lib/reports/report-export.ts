import type { ReportDetails } from "@/lib/reports/types";

export function createReportJsonExport(report: ReportDetails) {
  return {
    report: {
      id: report.id,
      title: report.title,
      status: report.status,
      createdAt: report.createdAt,
      totalFeedbackCount: report.totalFeedbackCount,
      approvedThemeCount: report.approvedThemeCount,
    },

    dataset: {
      id: report.dataset.id,
      name: report.dataset.name,
      createdAt: report.dataset.createdAt,
    },

    themes: report.themes.map((theme) => ({
      position: theme.position,
      name: theme.name,
      summary: theme.summary,

      recurringProblem: theme.recurringProblem,

      proposedProblemStatement: theme.proposedProblemStatement,

      patternType: theme.patternType,

      historicalComparison: theme.historicalComparison,

      supportingFeedbackCount: theme.supportingFeedbackCount,

      citations: theme.feedbackCitations.map((citation) => ({
        referenceId: citation.referenceId,

        feedbackText: citation.feedbackText,

        source: citation.source,
        userType: citation.userType,

        productArea: citation.productArea,

        feedbackDate: citation.feedbackDate,

        rating: citation.rating,
      })),
    })),
  };
}

export function createReportCitationCsv(report: ReportDetails) {
  const rows: Array<Array<string | number>> = [
    [
      "Theme Position",
      "Theme Name",
      "Pattern Type",
      "Reference ID",
      "Feedback Text",
      "Source",
      "User Type",
      "Product Area",
      "Feedback Date",
      "Rating",
    ],
  ];

  for (const theme of report.themes) {
    for (const citation of theme.feedbackCitations) {
      rows.push([
        theme.position,
        theme.name,
        theme.patternType,
        citation.referenceId,
        citation.feedbackText,
        citation.source,
        citation.userType,
        citation.productArea,
        citation.feedbackDate.toISOString(),
        citation.rating ?? "",
      ]);
    }
  }

  return rows.map((row) => row.map(escapeCsvValue).join(",")).join("\n");
}

export function escapeCsvValue(value: string | number) {
  const text = String(value);

  if (
    text.includes(",") ||
    text.includes('"') ||
    text.includes("\n") ||
    text.includes("\r")
  ) {
    return `"${text.replaceAll('"', '""')}"`;
  }

  return text;
}
