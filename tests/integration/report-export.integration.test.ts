import { beforeEach, describe, expect, it } from "vitest";

import { db } from "@/lib/db";
import {
  createReportCitationCsv,
  createReportJsonExport,
} from "@/lib/reports/report-export";
import { getReportById } from "@/services/report.service";
import { GET as getJsonExport } from "@/app/api/reports/[reportId]/export/json/route";
import {
  cleanTestDatabase,
  createTestDataset,
  createTestReport,
} from "@/tests/helper/integration-factories";

describe("report exports", () => {
  //   beforeEach(cleanTestDatabase);
  beforeEach(async () => {
    await cleanTestDatabase();
  });
  //   afterEach(() => {
  //     vi.restoreAllMocks();
  //     return cleanTestDatabase();
  //   });

  it("JSON export contains report snapshots", async () => {
    const dataset = await createTestDataset();
    const createdReport = await createTestReport({
      datasetId: dataset.id,
      title: "Snapshot export report",
      themes: [
        {
          name: "Checkout Performance and Reliability",
          position: 1,
          citations: [
            {
              referenceId: "FB-JSON-1",
              feedbackText: "Payment confirmation takes too long.",
            },
          ],
        },
      ],
    });

    const report = await getReportById(createdReport.id);
    expect(report).not.toBeNull();

    const payload = createReportJsonExport(report!);
    expect(payload.report.title).toBe("Snapshot export report");
    expect(payload.themes).toHaveLength(1);
    expect(payload.themes[0]).toMatchObject({
      name: "Checkout Performance and Reliability",
      citations: [
        {
          referenceId: "FB-JSON-1",
          feedbackText: "Payment confirmation takes too long.",
        },
      ],
    });
  });

  it("CSV export escapes commas and quotes", async () => {
    const dataset = await createTestDataset();
    const createdReport = await createTestReport({
      datasetId: dataset.id,
      themes: [
        {
          name: 'Checkout, Payments "Critical"',
          position: 1,
          citations: [
            {
              referenceId: "FB-CSV-ESCAPE",
              feedbackText:
                'The payment failed, and the message said "Try again".',
            },
          ],
        },
      ],
    });

    const report = await getReportById(createdReport.id);
    expect(report).not.toBeNull();

    const csv = createReportCitationCsv(report!);
    expect(csv).toContain('"Checkout, Payments ""Critical"""');
    expect(csv).toContain(
      '"The payment failed, and the message said ""Try again""."',
    );
  });

  it("CSV export includes every citation", async () => {
    const dataset = await createTestDataset();
    const createdReport = await createTestReport({
      datasetId: dataset.id,
      themes: [
        {
          name: "Checkout theme",
          position: 1,
          citations: [
            { referenceId: "FB-CSV-1", feedbackText: "First citation." },
            { referenceId: "FB-CSV-2", feedbackText: "Second citation." },
          ],
        },
        {
          name: "Dashboard theme",
          position: 2,
          citations: [
            { referenceId: "FB-CSV-3", feedbackText: "Third citation." },
          ],
        },
      ],
    });

    const report = await getReportById(createdReport.id);
    expect(report).not.toBeNull();

    const csv = createReportCitationCsv(report!);
    expect(csv).toContain("FB-CSV-1");
    expect(csv).toContain("FB-CSV-2");
    expect(csv).toContain("FB-CSV-3");
    expect(csv.trim().split(/\r?\n/)).toHaveLength(4);
  });

  it("missing report returns 404", async () => {
    const reportId = "missing-report-id";
    const response = await getJsonExport(
      new Request(`http://localhost/api/reports/${reportId}/export/json`),
      { params: Promise.resolve({ reportId }) },
    );

    expect(response.status).toBe(404);
  });

  it("export does not query live theme content", async () => {
    const dataset = await createTestDataset();
    const createdReport = await createTestReport({
      datasetId: dataset.id,
      themes: [
        {
          name: "Snapshot theme name",
          position: 1,
          citations: [
            {
              referenceId: "FB-SNAPSHOT-EXPORT",
              feedbackText: "Snapshot feedback text.",
            },
          ],
        },
      ],
    });

    const reportTheme = createdReport.themes[0];
    await db.theme.update({
      where: { id: reportTheme.themeId },
      data: { name: "Modified live theme", summary: "Modified live summary." },
    });
    await db.feedbackItem.update({
      where: { id: reportTheme.feedbackCitations[0].feedbackItemId },
      data: { feedbackText: "Modified live feedback." },
    });

    const report = await getReportById(createdReport.id);
    expect(report).not.toBeNull();

    const json = createReportJsonExport(report!);
    const csv = createReportCitationCsv(report!);

    expect(json.themes[0].name).toBe("Snapshot theme name");
    expect(json.themes[0].citations[0].feedbackText).toBe(
      "Snapshot feedback text.",
    );
    expect(csv).toContain("Snapshot theme name");
    expect(csv).toContain("Snapshot feedback text.");
    expect(csv).not.toContain("Modified live theme");
    expect(csv).not.toContain("Modified live feedback.");
  });
});
// import { afterEach, beforeEach, describe, expect, it } from "vitest";

// import { db } from "@/lib/db";
// import {
//   createReportCitationCsv,
//   createReportJsonExport,
// } from "@/lib/reports/report-export";
// import { getReportById } from "@/services/report.service";

// import {
//   cleanTestDatabase,
//   createTestDataset,
//   createTestReport,
// } from "@/tests/helper/integration-factories";

// /*
//  * Adjust these imports to your actual route locations.
//  */
// import { GET as getJsonExport } from "@/app/api/reports/[reportId]/export/json/route";

// import { GET as getCsvExport } from "@/app/api/reports/[reportId]/export/citations/route";
// import { PatternType, ThemeStatus } from "@/lib/generated/prisma/enums";
// // import {
// //   cleanTestDatabase,
// //   createTestDataset,
// //   createTestReport,
// // } from "../healper/integration-factories";

// describe("report exports", () => {
//   beforeEach(async () => {
//     await cleanTestDatabase();
//   });

//   afterEach(async () => {
//     await cleanTestDatabase();
//   });

//   it("JSON export contains report snapshots", async () => {
//     const dataset = await createTestDataset();

//     const createdReport = await createTestReport({
//       datasetId: dataset.id,
//       title: "Snapshot export report",

//       themes: [
//         {
//           name: "Checkout Performance and Reliability",

//           position: 1,

//           citations: [
//             {
//               referenceId: "FB-JSON-1",

//               feedbackText: "Payment confirmation takes too long.",
//             },
//           ],
//         },
//       ],
//     });

//     const report = await getReportById(createdReport.id);

//     expect(report).not.toBeNull();

//     const payload = createReportJsonExport(report!);

//     expect(payload.report.title).toBe("Snapshot export report");

//     expect(payload.themes).toHaveLength(1);

//     expect(payload.themes[0]).toMatchObject({
//       name: "Checkout Performance and Reliability",

//       citations: [
//         {
//           referenceId: "FB-JSON-1",
//           feedbackText: "Payment confirmation takes too long.",
//         },
//       ],
//     });
//   });

//   it("JSON route returns snapshot data", async () => {
//     const dataset = await createTestDataset();

//     const createdReport = await createTestReport({
//       datasetId: dataset.id,

//       themes: [
//         {
//           name: "Snapshot theme",
//           position: 1,

//           citations: [
//             {
//               referenceId: "FB-ROUTE-JSON",

//               feedbackText: "Snapshot citation text.",
//             },
//           ],
//         },
//       ],
//     });

//     const request = new Request(
//       `http://localhost/api/reports/${createdReport.id}/export/json`,
//     );

//     const response = await getJsonExport(request, {
//       params: Promise.resolve({
//         reportId: createdReport.id,
//       }),
//     });

//     expect(response.status).toBe(200);

//     expect(response.headers.get("Content-Type")).toContain("application/json");

//     expect(response.headers.get("Content-Disposition")).toContain("attachment");

//     const body = await response.json();

//     expect(body.themes[0].name).toBe("Snapshot theme");

//     expect(body.themes[0].citations[0].referenceId).toBe("FB-ROUTE-JSON");
//   });

//   it("CSV export escapes commas and quotes", async () => {
//     const dataset = await createTestDataset();

//     const createdReport = await createTestReport({
//       datasetId: dataset.id,

//       themes: [
//         {
//           name: 'Checkout, Payments "Critical"',

//           position: 1,

//           citations: [
//             {
//               referenceId: "FB-CSV-ESCAPE",

//               feedbackText:
//                 'The payment failed, and the message said "Try again".',
//             },
//           ],
//         },
//       ],
//     });

//     const report = await getReportById(createdReport.id);

//     expect(report).not.toBeNull();

//     const csv = createReportCitationCsv(report!);

//     expect(csv).toContain('"Checkout, Payments ""Critical"""');

//     expect(csv).toContain(
//       '"The payment failed, and the message said ""Try again""."',
//     );
//   });

//   it("CSV export includes every citation", async () => {
//     const dataset = await createTestDataset();

//     const createdReport = await createTestReport({
//       datasetId: dataset.id,

//       themes: [
//         {
//           name: "Checkout theme",
//           position: 1,

//           citations: [
//             {
//               referenceId: "FB-CSV-1",
//               feedbackText: "First citation.",
//             },
//             {
//               referenceId: "FB-CSV-2",
//               feedbackText: "Second citation.",
//             },
//           ],
//         },

//         {
//           name: "Dashboard theme",
//           position: 2,

//           citations: [
//             {
//               referenceId: "FB-CSV-3",
//               feedbackText: "Third citation.",
//             },
//           ],
//         },
//       ],
//     });

//     const report = await getReportById(createdReport.id);

//     expect(report).not.toBeNull();

//     const csv = createReportCitationCsv(report!);

//     expect(csv).toContain("FB-CSV-1");
//     expect(csv).toContain("FB-CSV-2");
//     expect(csv).toContain("FB-CSV-3");

//     const lines = csv.trim().split(/\r?\n/);

//     /*
//      * Header + three citation rows.
//      */
//     expect(lines).toHaveLength(4);
//   });

//   it("CSV route returns every citation", async () => {
//     const dataset = await createTestDataset();

//     const createdReport = await createTestReport({
//       datasetId: dataset.id,

//       themes: [
//         {
//           name: "CSV route theme",
//           position: 1,

//           citations: [
//             {
//               referenceId: "FB-CSV-ROUTE-1",
//               feedbackText: "First route citation.",
//             },
//             {
//               referenceId: "FB-CSV-ROUTE-2",
//               feedbackText: "Second route citation.",
//             },
//           ],
//         },
//       ],
//     });

//     const request = new Request(
//       `http://localhost/api/reports/${createdReport.id}/export/citations`,
//     );

//     const response = await getCsvExport(request, {
//       params: Promise.resolve({
//         reportId: createdReport.id,
//       }),
//     });

//     expect(response.status).toBe(200);

//     expect(response.headers.get("Content-Type")).toContain("text/csv");

//     const csv = await response.text();

//     expect(csv).toContain("FB-CSV-ROUTE-1");

//     expect(csv).toContain("FB-CSV-ROUTE-2");
//   });

//   it("returns 404 when the report does not exist", async () => {
//     const missingId = "missing-report-id";

//     const jsonResponse = await getJsonExport(
//       new Request(`http://localhost/api/reports/${missingId}/export/json`),
//       {
//         params: Promise.resolve({
//           reportId: missingId,
//         }),
//       },
//     );

//     expect(jsonResponse.status).toBe(404);

//     const csvResponse = await getCsvExport(
//       new Request(`http://localhost/api/reports/${missingId}/export/citations`),
//       {
//         params: Promise.resolve({
//           reportId: missingId,
//         }),
//       },
//     );

//     expect(csvResponse.status).toBe(404);
//   });

//   it("exports report snapshots instead of live theme content", async () => {
//     const dataset = await createTestDataset();

//     /*
//      * Create live data.
//      */
//     const liveFeedback = await db.feedbackItem.create({
//       data: {
//         datasetId: dataset.id,
//         referenceId: "FB-LIVE-1",
//         rowNumber: 1,

//         feedbackText: "Original live feedback.",

//         source: "Support ticket",
//         userType: "Customer",
//         productArea: "Checkout",

//         feedbackDate: new Date("2026-07-01T10:00:00.000Z"),

//         rating: 2,
//       },
//     });
//     const liveTheme = await db.theme.create({
//       data: {
//         datasetId: dataset.id,

//         name: "Original live theme",

//         summary: "Original live summary.",

//         recurringProblem: "Original live recurring problem.",

//         proposedProblemStatement: "Original live problem statement.",

//         status: ThemeStatus.APPROVED,
//         patternType: PatternType.ISOLATED,
//         supportingFeedbackCount: 1,

//         historicalComparison: {
//           summary: "Original historical comparison.",
//           relatedHistoricalThemeIds: [],
//         },

//         feedbackLinks: {
//           create: {
//             feedbackItemId: liveFeedback.id,
//           },
//         },
//       },
//     });
//     // const liveTheme = await db.theme.create({
//     //   data: {
//     //     datasetId: dataset.id,

//     //     name: "Original live theme",

//     //     summary: "Original live summary.",

//     //     recurringProblem: "Original live recurring problem.",

//     //     proposedProblemStatement: "Original live problem statement.",

//     //     status: "APPROVED",
//     //     patternType: "ISOLATED",
//     //     position: 1,
//     //     supportingFeedbackCount: 1,

//     //     historicalComparison: {
//     //       summary: "Original historical comparison.",
//     //       relatedHistoricalThemeIds: [],
//     //     },

//     //     feedbackLinks: {
//     //       create: {
//     //         feedbackItemId: liveFeedback.id,
//     //       },
//     //     },
//     //   },
//     // });

//     /*
//      * Create an immutable report snapshot.
//      */
//     const createdReport = await createTestReport({
//       datasetId: dataset.id,

//       themes: [
//         {
//           name: "Snapshot theme name",
//           position: 1,

//           citations: [
//             {
//               referenceId: "FB-LIVE-1",

//               feedbackText: "Snapshot feedback text.",
//             },
//           ],
//         },
//       ],
//     });

//     /*
//      * Modify live records after snapshot creation.
//      */
//     await db.theme.update({
//       where: {
//         id: liveTheme.id,
//       },

//       data: {
//         name: "Modified live theme",
//         summary: "Modified live summary.",
//       },
//     });

//     await db.feedbackItem.update({
//       where: {
//         id: liveFeedback.id,
//       },

//       data: {
//         feedbackText: "Modified live feedback.",
//       },
//     });

//     const report = await getReportById(createdReport.id);

//     expect(report).not.toBeNull();

//     const json = createReportJsonExport(report!);

//     const csv = createReportCitationCsv(report!);

//     expect(json.themes[0].name).toBe("Snapshot theme name");

//     expect(json.themes[0].citations[0].feedbackText).toBe(
//       "Snapshot feedback text.",
//     );

//     expect(json.themes[0].name).not.toBe("Modified live theme");

//     expect(json.themes[0].citations[0].feedbackText).not.toBe(
//       "Modified live feedback.",
//     );

//     expect(csv).toContain("Snapshot theme name");

//     expect(csv).toContain("Snapshot feedback text.");

//     expect(csv).not.toContain("Modified live theme");

//     expect(csv).not.toContain("Modified live feedback.");
//   });
// });
