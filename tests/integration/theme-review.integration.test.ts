import { beforeEach, describe, expect, it } from "vitest";

import { ReviewActionType, ThemeStatus } from "@/lib/generated/prisma/enums";
import { db } from "@/lib/db";
import {
  mergeThemes,
  renameTheme,
  splitTheme,
  updateThemeReviewStatus,
} from "@/services/theme-review.service";
import { createReviewedReport } from "@/services/report.service";
import {
  cleanTestDatabase,
  createTestDataset,
  createTestFeedback,
  createTestTheme,
} from "@/tests/helper/integration-factories";

describe("theme review workflow", () => {
  //   beforeEach(cleanTestDatabase);
  beforeEach(async () => {
    await cleanTestDatabase();
  });
  //   afterEach(cleanTestDatabase);

  it("approves a GENERATED theme", async () => {
    const dataset = await createTestDataset();
    const theme = await createTestTheme({
      datasetId: dataset.id,
      status: ThemeStatus.GENERATED,
    });

    await updateThemeReviewStatus(theme.id, ThemeStatus.APPROVED);

    const storedTheme = await db.theme.findUniqueOrThrow({
      where: { id: theme.id },
    });
    const auditEvent = await db.themeReviewEvent.findFirst({
      where: { themeId: theme.id, action: ReviewActionType.APPROVED },
    });

    expect(storedTheme.status).toBe(ThemeStatus.APPROVED);
    expect(auditEvent).not.toBeNull();
  });

  it("rejects a GENERATED theme", async () => {
    const dataset = await createTestDataset();
    const theme = await createTestTheme({
      datasetId: dataset.id,
      status: ThemeStatus.GENERATED,
    });

    await updateThemeReviewStatus(theme.id, ThemeStatus.REJECTED);

    const storedTheme = await db.theme.findUniqueOrThrow({
      where: { id: theme.id },
    });
    const auditEvent = await db.themeReviewEvent.findFirst({
      where: { themeId: theme.id, action: ReviewActionType.REJECTED },
    });

    expect(storedTheme.status).toBe(ThemeStatus.REJECTED);
    expect(auditEvent).not.toBeNull();
  });

  it("renames a theme and creates an audit event", async () => {
    const dataset = await createTestDataset();
    const theme = await createTestTheme({
      datasetId: dataset.id,
      name: "Old checkout theme",
    });

    await renameTheme(theme.id, "Checkout Performance and Reliability");

    const storedTheme = await db.theme.findUniqueOrThrow({
      where: { id: theme.id },
    });
    const auditEvent = await db.themeReviewEvent.findFirst({
      where: { themeId: theme.id, action: ReviewActionType.RENAMED },
    });

    expect(storedTheme.name).toBe("Checkout Performance and Reliability");
    expect(auditEvent).not.toBeNull();
  });

  it("merges themes transactionally", async () => {
    const dataset = await createTestDataset();
    const firstFeedback = await createTestFeedback({
      datasetId: dataset.id,
      referenceId: "FB-MERGE-1",
    });
    const secondFeedback = await createTestFeedback({
      datasetId: dataset.id,
      referenceId: "FB-MERGE-2",
    });
    const firstTheme = await createTestTheme({
      datasetId: dataset.id,
      name: "Checkout slowness",
      feedbackItemIds: [firstFeedback.id],
    });
    const secondTheme = await createTestTheme({
      datasetId: dataset.id,
      name: "Payment failures",
      feedbackItemIds: [secondFeedback.id],
    });

    await mergeThemes(dataset.id, {
      themeIds: [firstTheme.id, secondTheme.id],
      name: "Checkout Performance and Reliability",
      summary: "Users experience checkout and payment failures.",
      recurringProblem: "Checkout completion is unreliable.",
      proposedProblemStatement:
        "Customers need a reliable and responsive checkout flow.",
    });

    const sourceThemes = await db.theme.findMany({
      where: { id: { in: [firstTheme.id, secondTheme.id] } },
    });
    const mergedTheme = await db.theme.findFirstOrThrow({
      where: {
        datasetId: dataset.id,
        name: "Checkout Performance and Reliability",
        status: ThemeStatus.GENERATED,
      },
      include: { feedbackLinks: true },
    });
    const auditEvent = await db.themeReviewEvent.findFirst({
      where: { datasetId: dataset.id, action: ReviewActionType.MERGED },
    });

    expect(sourceThemes).toHaveLength(2);
    expect(
      sourceThemes.every((item) => item.status === ThemeStatus.ARCHIVED),
    ).toBe(true);
    expect(mergedTheme.feedbackLinks).toHaveLength(2);
    expect(auditEvent).not.toBeNull();
  });

  it("merge deduplicates citations", async () => {
    const dataset = await createTestDataset();
    const sharedFeedback = await createTestFeedback({
      datasetId: dataset.id,
      referenceId: "FB-SHARED",
    });
    const uniqueFeedback = await createTestFeedback({
      datasetId: dataset.id,
      referenceId: "FB-UNIQUE",
    });
    const firstTheme = await createTestTheme({
      datasetId: dataset.id,
      name: "First theme",
      feedbackItemIds: [sharedFeedback.id],
    });
    const secondTheme = await createTestTheme({
      datasetId: dataset.id,
      name: "Second theme",
      feedbackItemIds: [sharedFeedback.id, uniqueFeedback.id],
    });

    await mergeThemes(dataset.id, {
      themeIds: [firstTheme.id, secondTheme.id],
      name: "Merged checkout theme",
      summary: "Combined checkout feedback theme.",
      recurringProblem: "Users face recurring checkout problems.",
      proposedProblemStatement: "Customers need consistent checkout actions.",
    });

    const mergedTheme = await db.theme.findFirstOrThrow({
      where: {
        datasetId: dataset.id,
        name: "Merged checkout theme",
        status: ThemeStatus.GENERATED,
      },
      include: { feedbackLinks: true },
    });
    const feedbackIds = mergedTheme.feedbackLinks.map(
      (link) => link.feedbackItemId,
    );

    expect(feedbackIds).toHaveLength(2);
    expect(new Set(feedbackIds).size).toBe(2);
    expect(feedbackIds).toEqual(
      expect.arrayContaining([sharedFeedback.id, uniqueFeedback.id]),
    );
  });

  it("splits a theme transactionally", async () => {
    const dataset = await createTestDataset();
    const firstFeedback = await createTestFeedback({
      datasetId: dataset.id,
      referenceId: "FB-SPLIT-1",
    });
    const secondFeedback = await createTestFeedback({
      datasetId: dataset.id,
      referenceId: "FB-SPLIT-2",
    });
    const sourceTheme = await createTestTheme({
      datasetId: dataset.id,
      name: "Broad checkout issues",
      feedbackItemIds: [firstFeedback.id, secondFeedback.id],
    });

    await splitTheme(sourceTheme.id, {
      children: [
        {
          name: "Checkout Performance",
          summary: "Users experience slow checkout interactions.",
          recurringProblem: "Checkout actions take too long.",
          proposedProblemStatement: "Customers need faster checkout.",
          feedbackItemIds: [firstFeedback.id],
        },
        {
          name: "Payment Reliability",
          summary: "Users experience payment failures.",
          recurringProblem: "Payment completion fails unpredictably.",
          proposedProblemStatement: "Customers need reliable payments.",
          feedbackItemIds: [secondFeedback.id],
        },
      ],
    });

    const storedSource = await db.theme.findUniqueOrThrow({
      where: { id: sourceTheme.id },
    });
    const children = await db.theme.findMany({
      where: {
        datasetId: dataset.id,
        name: { in: ["Checkout Performance", "Payment Reliability"] },
      },
      include: { feedbackLinks: true },
    });
    const auditEvent = await db.themeReviewEvent.findFirst({
      where: { datasetId: dataset.id, action: ReviewActionType.SPLIT },
    });

    expect(storedSource.status).toBe(ThemeStatus.ARCHIVED);
    expect(children).toHaveLength(2);
    expect(
      children.every((item) => item.status === ThemeStatus.GENERATED),
    ).toBe(true);
    expect(children.map((item) => item.feedbackLinks.length).sort()).toEqual([
      1, 1,
    ]);
    expect(auditEvent).not.toBeNull();
  });

  it("split requires complete citation assignment", async () => {
    const dataset = await createTestDataset();
    const firstFeedback = await createTestFeedback({ datasetId: dataset.id });
    const secondFeedback = await createTestFeedback({ datasetId: dataset.id });
    const sourceTheme = await createTestTheme({
      datasetId: dataset.id,
      feedbackItemIds: [firstFeedback.id, secondFeedback.id],
    });

    await expect(
      splitTheme(sourceTheme.id, {
        children: [
          {
            name: "First child",
            summary: "First child summary.",
            recurringProblem: "First child problem.",
            proposedProblemStatement: "First child statement.",
            feedbackItemIds: [firstFeedback.id],
          },
          {
            name: "Second child",
            summary: "Second child summary.",
            recurringProblem: "Second child problem.",
            proposedProblemStatement: "Second child statement.",
            feedbackItemIds: [],
          },
        ],
      }),
    ).rejects.toThrow();

    const storedSource = await db.theme.findUniqueOrThrow({
      where: { id: sourceTheme.id },
    });
    const childCount = await db.theme.count({
      where: { datasetId: dataset.id, id: { not: sourceTheme.id } },
    });

    expect(storedSource.status).toBe(ThemeStatus.GENERATED);
    expect(childCount).toBe(0);
  });

  it("archived source themes cannot be reviewed", async () => {
    const dataset = await createTestDataset();
    const theme = await createTestTheme({
      datasetId: dataset.id,
      status: ThemeStatus.ARCHIVED,
    });

    await expect(
      updateThemeReviewStatus(theme.id, ThemeStatus.APPROVED),
    ).rejects.toThrow();

    const storedTheme = await db.theme.findUniqueOrThrow({
      where: { id: theme.id },
    });
    expect(storedTheme.status).toBe(ThemeStatus.ARCHIVED);
  });

  it("report includes approved themes only and excludes rejected and archived themes", async () => {
    const dataset = await createTestDataset();
    const approvedFeedback = await createTestFeedback({
      datasetId: dataset.id,
      referenceId: "FB-APPROVED",
    });
    const rejectedFeedback = await createTestFeedback({
      datasetId: dataset.id,
      referenceId: "FB-REJECTED",
    });
    const archivedFeedback = await createTestFeedback({
      datasetId: dataset.id,
      referenceId: "FB-ARCHIVED",
    });

    await createTestTheme({
      datasetId: dataset.id,
      name: "Approved theme",
      status: ThemeStatus.APPROVED,
      feedbackItemIds: [approvedFeedback.id],
    });
    await createTestTheme({
      datasetId: dataset.id,
      name: "Rejected theme",
      status: ThemeStatus.REJECTED,
      feedbackItemIds: [rejectedFeedback.id],
    });
    await createTestTheme({
      datasetId: dataset.id,
      name: "Archived theme",
      status: ThemeStatus.ARCHIVED,
      feedbackItemIds: [archivedFeedback.id],
    });

    const report = await createReviewedReport({
      datasetId: dataset.id,
      title: "Approved Themes Integration Report",
    });
    const storedReport = await db.report.findUniqueOrThrow({
      where: { id: report.id },
      include: { themes: { include: { feedbackCitations: true } } },
    });

    expect(storedReport.themes.map((theme) => theme.name)).toEqual([
      "Approved theme",
    ]);
    expect(storedReport.themes[0].feedbackCitations).toHaveLength(1);
    expect(storedReport.themes[0].feedbackCitations[0].referenceId).toBe(
      "FB-APPROVED",
    );
  });

  it("report snapshots remain unchanged after live-theme edits", async () => {
    const dataset = await createTestDataset();
    const feedback = await createTestFeedback({
      datasetId: dataset.id,
      referenceId: "FB-SNAPSHOT",
      feedbackText: "Original feedback snapshot text.",
    });
    const theme = await createTestTheme({
      datasetId: dataset.id,
      name: "Original live theme name",
      status: ThemeStatus.APPROVED,
      feedbackItemIds: [feedback.id],
    });

    const report = await createReviewedReport({
      datasetId: dataset.id,
      title: "Snapshot integrity report",
    });
    const before = await db.report.findUniqueOrThrow({
      where: { id: report.id },
      include: { themes: { include: { feedbackCitations: true } } },
    });

    await db.theme.update({
      where: { id: theme.id },
      data: { name: "Edited live theme name", summary: "Edited summary." },
    });
    await db.feedbackItem.update({
      where: { id: feedback.id },
      data: { feedbackText: "Edited live feedback text." },
    });

    const after = await db.report.findUniqueOrThrow({
      where: { id: report.id },
      include: { themes: { include: { feedbackCitations: true } } },
    });

    expect(after.themes[0].name).toBe(before.themes[0].name);
    expect(after.themes[0].summary).toBe(before.themes[0].summary);
    expect(after.themes[0].feedbackCitations[0].feedbackText).toBe(
      "Original feedback snapshot text.",
    );
  });
});

// import { afterEach, beforeEach, describe, expect, it } from "vitest";

// import { ReviewActionType, ThemeStatus } from "@/lib/generated/prisma/enums";
// import { db } from "@/lib/db";

// /*
//  * Adjust these imports to your actual service files.
//  */
// import {
//   mergeThemes,
//   renameTheme,
//   splitTheme,
//   updateThemeReviewStatus,
// } from "@/services/theme-review.service";

// import { createReviewedReport } from "@/services/report.service";
// import {
//   cleanTestDatabase,
//   createTestDataset,
//   createTestFeedback,
//   createTestTheme,
// } from "../helper/integration-factories";

// // import {
// //   cleanTestDatabase,
// //   createTestDataset,
// //   createTestFeedback,
// //   createTestTheme,
// // } from "@/tests/helpers/integration-factories";

// describe("theme review workflow", () => {
//   beforeEach(async () => {
//     await cleanTestDatabase();
//   });

//   afterEach(async () => {
//     await cleanTestDatabase();
//   });

//   it("approves a GENERATED theme", async () => {
//     const dataset = await createTestDataset();

//     const feedback = await createTestFeedback({
//       datasetId: dataset.id,
//     });

//     const theme = await createTestTheme({
//       datasetId: dataset.id,
//       status: ThemeStatus.GENERATED,
//       feedbackItemIds: [feedback.id],
//     });

//     await updateThemeReviewStatus(theme.id, ThemeStatus.APPROVED);

//     const updatedTheme = await db.theme.findUniqueOrThrow({
//       where: {
//         id: theme.id,
//       },
//     });

//     expect(updatedTheme.status).toBe(ThemeStatus.APPROVED);

//     const event = await db.themeReviewEvent.findFirst({
//       where: {
//         themeId: theme.id,
//         action: ReviewActionType.APPROVED,
//       },
//     });

//     expect(event).not.toBeNull();
//   });

//   it("rejects a GENERATED theme", async () => {
//     const dataset = await createTestDataset();

//     const theme = await createTestTheme({
//       datasetId: dataset.id,
//       status: ThemeStatus.GENERATED,
//     });

//     await updateThemeReviewStatus(theme.id, ThemeStatus.REJECTED);

//     const updatedTheme = await db.theme.findUniqueOrThrow({
//       where: {
//         id: theme.id,
//       },
//     });

//     expect(updatedTheme.status).toBe(ThemeStatus.REJECTED);

//     const event = await db.themeReviewEvent.findFirst({
//       where: {
//         themeId: theme.id,
//         action: ReviewActionType.REJECTED,
//       },
//     });

//     expect(event).not.toBeNull();
//   });

//   it("renames a theme and creates an audit event", async () => {
//     const dataset = await createTestDataset();

//     const theme = await createTestTheme({
//       datasetId: dataset.id,
//       name: "Old checkout theme",
//     });

//     await renameTheme(theme.id, "Checkout Performance and Reliability");

//     const updatedTheme = await db.theme.findUniqueOrThrow({
//       where: {
//         id: theme.id,
//       },
//     });

//     expect(updatedTheme.name).toBe("Checkout Performance and Reliability");

//     const event = await db.themeReviewEvent.findFirst({
//       where: {
//         themeId: theme.id,
//         action: ReviewActionType.RENAMED,
//       },
//     });

//     expect(event).not.toBeNull();

//     expect(event?.previousValue).toMatchObject({
//       name: "Old checkout theme",
//     });

//     expect(event?.newValue).toMatchObject({
//       name: "Checkout Performance and Reliability",
//     });
//   });

//   it("merges themes transactionally", async () => {
//     const dataset = await createTestDataset();

//     const firstFeedback = await createTestFeedback({
//       datasetId: dataset.id,
//       referenceId: "FB-MERGE-1",
//     });

//     const secondFeedback = await createTestFeedback({
//       datasetId: dataset.id,
//       referenceId: "FB-MERGE-2",
//     });

//     const firstTheme = await createTestTheme({
//       datasetId: dataset.id,
//       name: "Checkout slowness",
//       feedbackItemIds: [firstFeedback.id],
//     });

//     const secondTheme = await createTestTheme({
//       datasetId: dataset.id,
//       name: "Payment failures",
//       feedbackItemIds: [secondFeedback.id],
//     });

//     const result = await mergeThemes(dataset.id, {
//       themeIds: [firstTheme.id, secondTheme.id],

//       name: "Checkout Performance and Reliability",

//       summary:
//         "Users experience slow checkout interactions and payment failures.",

//       recurringProblem:
//         "Checkout completion is unreliable because payment actions are slow or fail.",

//       proposedProblemStatement:
//         "Customers need a reliable and responsive checkout flow so they can complete purchases confidently.",
//     });

//     const sourceThemes = await db.theme.findMany({
//       where: {
//         id: {
//           in: [firstTheme.id, secondTheme.id],
//         },
//       },
//     });

//     expect(sourceThemes).toHaveLength(2);

//     expect(
//       sourceThemes.every((theme) => theme.status === ThemeStatus.ARCHIVED),
//     ).toBe(true);

//     const mergedTheme = await db.theme.findUniqueOrThrow({
//       where: {
//         id: result.id,
//       },

//       include: {
//         feedbackLinks: true,
//       },
//     });

//     expect(mergedTheme.status).toBe(ThemeStatus.GENERATED);

//     expect(mergedTheme.feedbackLinks).toHaveLength(2);

//     const mergeEvent = await db.themeReviewEvent.findFirst({
//       where: {
//         datasetId: dataset.id,
//         action: ReviewActionType.MERGED,
//       },
//     });

//     expect(mergeEvent).not.toBeNull();
//   });

//   it("rolls back merge when creation fails", async () => {
//     const dataset = await createTestDataset();

//     const firstTheme = await createTestTheme({
//       datasetId: dataset.id,
//       name: "First theme",
//     });

//     const secondTheme = await createTestTheme({
//       datasetId: dataset.id,
//       name: "Second theme",
//     });

//     await expect(
//       mergeThemes(dataset.id, {
//         themeIds: [firstTheme.id, secondTheme.id],

//         /*
//          * Use an invalid value that your validation
//          * or database rejects.
//          */
//         name: "",

//         summary: "",
//         recurringProblem: "",
//         proposedProblemStatement: "",
//       }),
//     ).rejects.toThrow();

//     const sourceThemes = await db.theme.findMany({
//       where: {
//         id: {
//           in: [firstTheme.id, secondTheme.id],
//         },
//       },
//     });

//     expect(
//       sourceThemes.every((theme) => theme.status === ThemeStatus.GENERATED),
//     ).toBe(true);

//     const mergedThemes = await db.theme.count({
//       where: {
//         datasetId: dataset.id,
//         status: ThemeStatus.ARCHIVED,
//       },
//     });

//     expect(mergedThemes).toBe(0);
//   });

//   it("deduplicates shared citations during merge", async () => {
//     const dataset = await createTestDataset();

//     const sharedFeedback = await createTestFeedback({
//       datasetId: dataset.id,
//       referenceId: "FB-SHARED",
//     });

//     const uniqueFeedback = await createTestFeedback({
//       datasetId: dataset.id,
//       referenceId: "FB-UNIQUE",
//     });

//     const firstTheme = await createTestTheme({
//       datasetId: dataset.id,
//       name: "First theme",
//       feedbackItemIds: [sharedFeedback.id],
//     });

//     const secondTheme = await createTestTheme({
//       datasetId: dataset.id,
//       name: "Second theme",
//       feedbackItemIds: [sharedFeedback.id, uniqueFeedback.id],
//     });

//     const result = await mergeThemes(dataset.id, {
//       themeIds: [firstTheme.id, secondTheme.id],

//       name: "Merged checkout theme",

//       summary: "Combined checkout feedback theme.",

//       recurringProblem: "Users face recurring checkout reliability problems.",

//       proposedProblemStatement:
//         "Customers need checkout actions to complete consistently and quickly.",
//     });

//     const mergedTheme = await db.theme.findUniqueOrThrow({
//       where: {
//         id: result.id,
//       },

//       include: {
//         feedbackLinks: true,
//       },
//     });

//     const feedbackIds = mergedTheme.feedbackLinks.map(
//       (link) => link.feedbackItemId,
//     );

//     expect(feedbackIds).toHaveLength(2);

//     expect(new Set(feedbackIds).size).toBe(2);

//     expect(feedbackIds).toEqual(
//       expect.arrayContaining([sharedFeedback.id, uniqueFeedback.id]),
//     );
//   });

//   it("splits a theme transactionally", async () => {
//     const dataset = await createTestDataset();

//     const firstFeedback = await createTestFeedback({
//       datasetId: dataset.id,
//       referenceId: "FB-SPLIT-1",
//     });

//     const secondFeedback = await createTestFeedback({
//       datasetId: dataset.id,
//       referenceId: "FB-SPLIT-2",
//     });

//     const sourceTheme = await createTestTheme({
//       datasetId: dataset.id,
//       name: "Broad checkout issues",
//       feedbackItemIds: [firstFeedback.id, secondFeedback.id],
//     });

//     const result = await splitTheme(sourceTheme.id, {
//       children: [
//         {
//           name: "Checkout Performance",
//           summary: "Users experience slow checkout interactions.",
//           recurringProblem: "Checkout actions take too long.",
//           proposedProblemStatement:
//             "Customers need checkout interactions to respond quickly.",
//           feedbackItemIds: [firstFeedback.id],
//         },
//         {
//           name: "Payment Reliability",
//           summary: "Users experience payment failures.",
//           recurringProblem: "Payment completion fails unpredictably.",
//           proposedProblemStatement:
//             "Customers need payments to complete consistently.",
//           feedbackItemIds: [secondFeedback.id],
//         },
//       ],
//     });

//     const archivedSource = await db.theme.findUniqueOrThrow({
//       where: {
//         id: sourceTheme.id,
//       },
//     });

//     expect(archivedSource.status).toBe(ThemeStatus.ARCHIVED);

//     /*
//      * Adapt this depending on whether splitTheme()
//      * returns an array or an object containing children.
//      */
//     const childThemeIds = Array.isArray(result)
//       ? result.map((theme) => theme.id)
//       : (result as { children: Array<{ id: string }> }).children.map(
//           (theme) => theme.id,
//         );

//     const children = await db.theme.findMany({
//       where: {
//         id: {
//           in: childThemeIds,
//         },
//       },

//       include: {
//         feedbackLinks: true,
//       },
//     });

//     expect(children).toHaveLength(2);

//     expect(
//       children.every((theme) => theme.status === ThemeStatus.GENERATED),
//     ).toBe(true);

//     expect(children.map((theme) => theme.feedbackLinks.length)).toEqual(
//       expect.arrayContaining([1, 1]),
//     );

//     const event = await db.themeReviewEvent.findFirst({
//       where: {
//         datasetId: dataset.id,
//         action: ReviewActionType.SPLIT,
//       },
//     });

//     expect(event).not.toBeNull();
//   });

//   it("rejects a split with incomplete citation assignment", async () => {
//     const dataset = await createTestDataset();

//     const firstFeedback = await createTestFeedback({
//       datasetId: dataset.id,
//       referenceId: "FB-INCOMPLETE-SPLIT-1",
//     });

//     const secondFeedback = await createTestFeedback({
//       datasetId: dataset.id,
//       referenceId: "FB-INCOMPLETE-SPLIT-2",
//     });

//     const sourceTheme = await createTestTheme({
//       datasetId: dataset.id,
//       feedbackItemIds: [firstFeedback.id, secondFeedback.id],
//     });

//     await expect(
//       splitTheme(sourceTheme.id, {
//         children: [
//           {
//             name: "First child",
//             summary: "First child theme summary.",
//             recurringProblem: "First child recurring problem.",
//             proposedProblemStatement: "First child problem statement.",
//             feedbackItemIds: [firstFeedback.id],
//           },
//           {
//             name: "Second child",
//             summary: "Second child theme summary.",
//             recurringProblem: "Second child recurring problem.",
//             proposedProblemStatement: "Second child problem statement.",

//             /*
//              * secondFeedback intentionally omitted.
//              */
//             feedbackItemIds: [],
//           },
//         ],
//       }),
//     ).rejects.toThrow();

//     const unchangedSource = await db.theme.findUniqueOrThrow({
//       where: {
//         id: sourceTheme.id,
//       },
//     });

//     expect(unchangedSource.status).toBe(ThemeStatus.GENERATED);

//     const childCount = await db.theme.count({
//       where: {
//         datasetId: dataset.id,

//         id: {
//           not: sourceTheme.id,
//         },
//       },
//     });

//     expect(childCount).toBe(0);
//   });

//   it("prevents reviewing an archived source theme", async () => {
//     const dataset = await createTestDataset();

//     const archivedTheme = await createTestTheme({
//       datasetId: dataset.id,
//       status: ThemeStatus.ARCHIVED,
//     });

//     await expect(
//       updateThemeReviewStatus(archivedTheme.id, ThemeStatus.APPROVED),
//     ).rejects.toThrow();

//     const unchangedTheme = await db.theme.findUniqueOrThrow({
//       where: {
//         id: archivedTheme.id,
//       },
//     });

//     expect(unchangedTheme.status).toBe(ThemeStatus.ARCHIVED);
//   });

//   it("creates a report containing approved themes only", async () => {
//     const dataset = await createTestDataset();

//     const approvedFeedback = await createTestFeedback({
//       datasetId: dataset.id,
//       referenceId: "FB-APPROVED",
//     });

//     const rejectedFeedback = await createTestFeedback({
//       datasetId: dataset.id,
//       referenceId: "FB-REJECTED",
//     });

//     const archivedFeedback = await createTestFeedback({
//       datasetId: dataset.id,
//       referenceId: "FB-ARCHIVED",
//     });

//     const approvedTheme = await createTestTheme({
//       datasetId: dataset.id,
//       name: "Approved theme",
//       status: ThemeStatus.APPROVED,
//       feedbackItemIds: [approvedFeedback.id],
//     });

//     const rejectedTheme = await createTestTheme({
//       datasetId: dataset.id,
//       name: "Rejected theme",
//       status: ThemeStatus.REJECTED,
//       feedbackItemIds: [rejectedFeedback.id],
//     });

//     const archivedTheme = await createTestTheme({
//       datasetId: dataset.id,
//       name: "Archived theme",
//       status: ThemeStatus.ARCHIVED,
//       feedbackItemIds: [archivedFeedback.id],
//     });

//     const report = await createReviewedReport({
//       datasetId: dataset.id,
//       title: "Approved Themes Integration Report",
//     });

//     const storedReport = await db.report.findUniqueOrThrow({
//       where: {
//         id: report.id,
//       },

//       include: {
//         themes: {
//           include: {
//             feedbackCitations: true,
//           },
//         },
//       },
//     });

//     expect(storedReport.themes).toHaveLength(1);

//     expect(storedReport.themes.map((theme) => theme.name)).toEqual([
//       "Approved theme",
//     ]);

//     expect(
//       storedReport.themes.some((theme) => theme.name === rejectedTheme.name),
//     ).toBe(false);

//     expect(
//       storedReport.themes.some((theme) => theme.name === archivedTheme.name),
//     ).toBe(false);

//     expect(storedReport.themes[0].feedbackCitations).toHaveLength(1);

//     expect(storedReport.themes[0].feedbackCitations[0].referenceId).toBe(
//       "FB-APPROVED",
//     );

//     expect(approvedTheme.status).toBe(ThemeStatus.APPROVED);
//   });

//   it("keeps report snapshots unchanged after live-theme edits", async () => {
//     const dataset = await createTestDataset();

//     const feedback = await createTestFeedback({
//       datasetId: dataset.id,
//       referenceId: "FB-SNAPSHOT",
//       feedbackText: "Original feedback snapshot text.",
//     });

//     const theme = await createTestTheme({
//       datasetId: dataset.id,
//       name: "Original live theme name",
//       status: ThemeStatus.APPROVED,
//       feedbackItemIds: [feedback.id],
//     });

//     const report = await createReviewedReport({
//       datasetId: dataset.id,
//       title: "Snapshot integrity report",
//     });

//     const reportBeforeEdit = await db.report.findUniqueOrThrow({
//       where: {
//         id: report.id,
//       },

//       include: {
//         themes: {
//           include: {
//             feedbackCitations: true,
//           },
//         },
//       },
//     });

//     await db.theme.update({
//       where: {
//         id: theme.id,
//       },

//       data: {
//         name: "Edited live theme name",
//         summary: "Edited live theme summary.",
//       },
//     });

//     await db.feedbackItem.update({
//       where: {
//         id: feedback.id,
//       },

//       data: {
//         feedbackText: "Edited live feedback text.",
//       },
//     });

//     const reportAfterEdit = await db.report.findUniqueOrThrow({
//       where: {
//         id: report.id,
//       },

//       include: {
//         themes: {
//           include: {
//             feedbackCitations: true,
//           },
//         },
//       },
//     });

//     expect(reportAfterEdit.themes[0].name).toBe(
//       reportBeforeEdit.themes[0].name,
//     );

//     expect(reportAfterEdit.themes[0].summary).toBe(
//       reportBeforeEdit.themes[0].summary,
//     );

//     expect(reportAfterEdit.themes[0].feedbackCitations[0].feedbackText).toBe(
//       "Original feedback snapshot text.",
//     );

//     expect(reportAfterEdit.themes[0].name).not.toBe("Edited live theme name");

//     expect(
//       reportAfterEdit.themes[0].feedbackCitations[0].feedbackText,
//     ).not.toBe("Edited live feedback text.");
//   });
// });
