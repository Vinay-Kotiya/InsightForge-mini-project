import {
  DatasetStatus,
  PatternType,
  ReportStatus,
  ThemeStatus,
} from "@/lib/generated/prisma/enums";
import { db } from "@/lib/db";

let sequence = 0;

function uniqueValue(prefix: string) {
  sequence += 1;
  return `${prefix}-${Date.now()}-${sequence}`;
}

function nextRowNumber() {
  sequence += 1;
  return sequence;
}

function calculatePatternType(feedbackCount: number): PatternType {
  if (feedbackCount <= 1) return PatternType.ISOLATED;
  if (feedbackCount <= 3) return PatternType.EMERGING;
  return PatternType.RECURRING;
}

export async function createTestDataset(overrides?: {
  name?: string;
  status?: DatasetStatus;
}) {
  return db.dataset.create({
    data: {
      name: overrides?.name ?? uniqueValue("Integration dataset"),
      originalFileName: `${uniqueValue("feedback")}.csv`,
      status: overrides?.status ?? DatasetStatus.COMPLETED,
    },
  });
}

export async function createTestFeedback({
  datasetId,
  referenceId,
  feedbackText,
  source = "Support ticket",
  userType = "Customer",
  productArea = "Checkout",
  rating = 3,
  rowNumber,
}: {
  datasetId: string;
  referenceId?: string;
  feedbackText?: string;
  source?: string;
  userType?: string;
  productArea?: string;
  rating?: number | null;
  rowNumber?: number;
}) {
  return db.feedbackItem.create({
    data: {
      datasetId,
      referenceId: referenceId ?? uniqueValue("FB"),
      feedbackText: feedbackText ?? "The checkout page is slow during payment.",
      source,
      userType,
      productArea,
      rating,
      rowNumber: rowNumber ?? nextRowNumber(),
      feedbackDate: new Date("2026-07-01T10:00:00.000Z"),
    },
  });
}

export async function createTestTheme({
  datasetId,
  name,
  status = ThemeStatus.GENERATED,
  feedbackItemIds = [],
}: {
  datasetId: string;
  name?: string;
  status?: ThemeStatus;
  feedbackItemIds?: string[];
}) {
  return db.theme.create({
    data: {
      datasetId,
      name: name ?? uniqueValue("Checkout reliability"),
      summary: "Users report recurring reliability problems during checkout.",
      recurringProblem:
        "Checkout actions frequently fail or take too long to complete.",
      proposedProblemStatement:
        "Customers need a faster and more reliable checkout experience so they can complete purchases without uncertainty.",
      patternType: calculatePatternType(feedbackItemIds.length),
      status,
      historicalComparison: {
        summary: "Related to previously observed checkout performance issues.",
        relatedHistoricalThemeIds: [],
      },
      feedbackLinks:
        feedbackItemIds.length > 0
          ? {
              create: feedbackItemIds.map((feedbackItemId) => ({
                feedbackItemId,
              })),
            }
          : undefined,
    },
    include: {
      feedbackLinks: true,
    },
  });
}

type CitationInput = {
  referenceId: string;
  feedbackText: string;
  source?: string;
  userType?: string;
  productArea?: string;
  rating?: number | null;
};

type ReportThemeInput = {
  sourceThemeId?: string;
  name: string;
  position: number;
  patternType?: PatternType;
  citations: CitationInput[];
};

export async function createTestReport({
  datasetId,
  title,
  status = ReportStatus.FINAL,
  themes,
}: {
  datasetId: string;
  title?: string;
  status?: ReportStatus;
  themes: ReportThemeInput[];
}) {
  const preparedThemes = await Promise.all(
    themes.map(async (theme) => {
      const sourceTheme = theme.sourceThemeId
        ? await db.theme.findUniqueOrThrow({
            where: { id: theme.sourceThemeId },
          })
        : await createTestTheme({
            datasetId,
            name: theme.name,
            status: ThemeStatus.APPROVED,
          });

      const citations = await Promise.all(
        theme.citations.map(async (citation) => {
          const feedbackItem = await createTestFeedback({
            datasetId,
            referenceId: citation.referenceId,
            feedbackText: citation.feedbackText,
            source: citation.source,
            userType: citation.userType,
            productArea: citation.productArea,
            rating: citation.rating,
          });

          return { citation, feedbackItem };
        }),
      );

      return { theme, sourceTheme, citations };
    }),
  );

  return db.report.create({
    data: {
      datasetId,
      title: title ?? uniqueValue("Reviewed report"),
      status,
      approvedThemeCount: themes.length,
      totalFeedbackCount: new Set(
        themes.flatMap((theme) =>
          theme.citations.map((citation) => citation.referenceId),
        ),
      ).size,
      themes: {
        create: preparedThemes.map(({ theme, sourceTheme, citations }) => ({
          theme: { connect: { id: sourceTheme.id } },
          position: theme.position,
          name: theme.name,
          summary: "Snapshot summary captured at report creation.",
          recurringProblem:
            "Snapshot recurring problem captured at report creation.",
          proposedProblemStatement:
            "Snapshot problem statement captured at report creation.",
          patternType:
            theme.patternType ?? calculatePatternType(citations.length),
          historicalComparison: {
            summary: "Snapshot historical comparison.",
            relatedHistoricalThemeIds: [],
          },
          supportingFeedbackCount: citations.length,
          feedbackCitations: {
            create: citations.map(({ citation, feedbackItem }) => ({
              feedbackItem: { connect: { id: feedbackItem.id } },
              referenceId: citation.referenceId,
              feedbackText: citation.feedbackText,
              source: citation.source ?? "Support ticket",
              userType: citation.userType ?? "Customer",
              productArea: citation.productArea ?? "Checkout",
              feedbackDate: new Date("2026-07-01T10:00:00.000Z"),
              rating: citation.rating ?? 3,
            })),
          },
        })),
      },
    },
    include: {
      themes: {
        include: {
          feedbackCitations: true,
        },
      },
    },
  });
}

// export async function cleanTestDatabase() {
//   await db.$transaction(
//     [
//       db.reportFeedbackCitation.deleteMany(),
//       db.reportTheme.deleteMany(),
//       db.report.deleteMany(),

//       db.themeReviewEvent.deleteMany(),
//       db.themeFeedback.deleteMany(),
//       db.theme.deleteMany(),

//       db.feedbackItem.deleteMany(),
//       db.workflowLog.deleteMany(),
//       db.dataset.deleteMany(),
//     ],
//     {
//       timeout: 60_000,
//     },
//   );
// }

export async function cleanTestDatabase() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not defined.");
  }

  // assertSafeTestDatabase(databaseUrl);

  await db.$executeRawUnsafe(`
    DO $$
    DECLARE
      table_names TEXT;
    BEGIN
      SELECT string_agg(
        format('%I.%I', schemaname, tablename),
        ', '
      )
      INTO table_names
      FROM pg_tables
      WHERE schemaname = 'public'
        AND tablename <> '_prisma_migrations';

      IF table_names IS NOT NULL THEN
        EXECUTE 'TRUNCATE TABLE '
          || table_names
          || ' RESTART IDENTITY CASCADE';
      END IF;
    END
    $$;
  `);
}

// function assertSafeTestDatabase(databaseUrl: string) {
//   let databaseName: string;

//   try {
//     const parsedUrl = new URL(databaseUrl);
//     databaseName = parsedUrl.pathname.replace(/^\/+/, "").toLowerCase();
//   } catch {
//     throw new Error("The test DATABASE_URL is invalid.");
//   }

//   if (!databaseName.includes("neondb")) {
//     throw new Error(
//       `Refusing to clean database "${databaseName}". ` +
//         "The database name must contain 'test'.",
//     );
//   }
// }

// export async function cleanTestDatabase() {
//   await db.reportFeedbackCitation.deleteMany();
//   await db.reportTheme.deleteMany();
//   await db.report.deleteMany();
//   await db.themeReviewEvent.deleteMany();
//   await db.themeFeedback.deleteMany();
//   await db.theme.deleteMany();
//   await db.workflowLog.deleteMany();
//   await db.workflowRun.deleteMany();
//   await db.feedbackItem.deleteMany();
//   await db.dataset.deleteMany();
// }

// import {
//   DatasetStatus,
//   PatternType,
//   ReportStatus,
//   ThemeStatus,
//   WorkflowStatus,
// } from "@/lib/generated/prisma/enums";
// import { db } from "@/lib/db";

// let sequence = 0;

// function uniqueValue(prefix: string) {
//   sequence += 1;

//   return `${prefix}-${Date.now()}-${sequence}`;
// }

// export async function createTestDataset(overrides?: {
//   name?: string;
//   status?: DatasetStatus;
// }) {
//   return db.dataset.create({
//     data: {
//       name: overrides?.name ?? uniqueValue("Integration dataset"),

//       originalFileName: uniqueValue("feedback") + ".csv",

//       status: overrides?.status ?? DatasetStatus.COMPLETED,

//       // Add other required Dataset fields here.
//       //
//       // Examples:
//       // totalRows: 3,
//       // validRows: 3,
//       // invalidRows: 0,
//     },
//   });
// }

// export async function createTestFeedback({
//   datasetId,
//   referenceId,
//   feedbackText,
//   source = "Support ticket",
//   userType = "Customer",
//   productArea = "Checkout",
//   rating = 3,
//   rowNumber = 1,
// }: {
//   datasetId: string;
//   referenceId?: string;
//   feedbackText?: string;
//   source?: string;
//   userType?: string;
//   productArea?: string;
//   rating?: number | null;
//   rowNumber?: number;
// }) {
//   return db.feedbackItem.create({
//     data: {
//       datasetId,

//       referenceId: referenceId ?? uniqueValue("FB"),

//       feedbackText: feedbackText ?? "The checkout page is slow during payment.",

//       source,
//       userType,
//       productArea,
//       rating,
//       rowNumber,

//       feedbackDate: new Date("2026-07-01T10:00:00.000Z"),

//       // Add other required FeedbackItem fields here.
//     },
//   });
// }

// export async function createTestTheme({
//   datasetId,
//   name,
//   status = ThemeStatus.GENERATED,
//   feedbackItemIds = [],
// }: {
//   datasetId: string;
//   name?: string;
//   status?: ThemeStatus;
//   feedbackItemIds?: string[];
// }) {
//   return db.theme.create({
//     data: {
//       datasetId,

//       name: name ?? uniqueValue("Checkout reliability"),

//       summary: "Users report recurring reliability problems during checkout.",

//       recurringProblem:
//         "Checkout actions frequently fail or take too long to complete.",

//       proposedProblemStatement:
//         "Customers need a faster and more reliable checkout experience so they can complete purchases without uncertainty.",

//       patternType: calculatePatternType(feedbackItemIds.length),

//       status,

//       historicalComparison: {
//         summary: "Related to previously observed checkout performance issues.",
//         relatedHistoricalThemeIds: [],
//       },

//       supportingFeedbackCount: feedbackItemIds.length,

//       feedbackLinks:
//         feedbackItemIds.length > 0
//           ? {
//               create: feedbackItemIds.map((feedbackItemId) => ({
//                 feedbackItemId,
//               })),
//             }
//           : undefined,
//     },

//     include: {
//       feedbackLinks: true,
//     },
//   });
// }
// // export async function createTestTheme({
// //   datasetId,
// //   name,
// //   status = ThemeStatus.GENERATED,
// //   feedbackItemIds = [],
// //   position,
// // }: {
// //   datasetId: string;
// //   name?: string;
// //   status?: ThemeStatus;
// //   feedbackItemIds?: string[];
// //   position?: number;
// // }) {
// //   return db.theme.create({
// //     data: {
// //       datasetId,

// //       name: name ?? uniqueValue("Checkout reliability"),

// //       summary: "Users report recurring reliability problems during checkout.",

// //       recurringProblem:
// //         "Checkout actions frequently fail or take too long to complete.",

// //       proposedProblemStatement:
// //         "Customers need a faster and more reliable checkout experience so they can complete purchases without uncertainty.",

// //       patternType: calculatePatternType(feedbackItemIds.length),

// //       status,

// //       position: position ?? 1,

// //       historicalComparison: {
// //         summary: "Related to previously observed checkout performance issues.",
// //         relatedHistoricalThemeIds: [],
// //       },

// //       supportingFeedbackCount: feedbackItemIds.length,

// //       feedbackLinks:
// //         feedbackItemIds.length > 0
// //           ? {
// //               create: feedbackItemIds.map((feedbackItemId) => ({
// //                 feedbackItemId,
// //               })),
// //             }
// //           : undefined,

// //       // Add other required Theme fields here.
// //     },

// //     include: {
// //       feedbackLinks: true,
// //     },
// //   });
// // }

// export async function createTestReport({
//   datasetId,
//   title,
//   status = ReportStatus.FINAL,
//   themes,
// }: {
//   datasetId: string;
//   title?: string;
//   status?: ReportStatus;
//   themes: Array<{
//     name: string;
//     position: number;
//     patternType?: PatternType;

//     citations: Array<{
//       referenceId: string;
//       feedbackText: string;
//       source?: string;
//       userType?: string;
//       productArea?: string;
//       rating?: number | null;
//     }>;
//   }>;
// }) {
//   const totalFeedbackCount = new Set(
//     themes.flatMap((theme) =>
//       theme.citations.map((citation) => citation.referenceId),
//     ),
//   ).size;

//   /*
//    * ReportTheme requires a source Theme relation.
//    * Create one live source theme for every snapshot.
//    */
//   const sourceThemes = await Promise.all(
//     themes.map((theme) =>
//       db.theme.create({
//         data: {
//           datasetId,

//           name: theme.name,

//           summary: "Live source summary.",

//           recurringProblem: "Live source recurring problem.",

//           proposedProblemStatement: "Live source problem statement.",

//           status: ThemeStatus.APPROVED,

//           patternType:
//             theme.patternType ?? calculatePatternType(theme.citations.length),

//           supportingFeedbackCount: theme.citations.length,

//           historicalComparison: {
//             summary: "Live source historical comparison.",
//             relatedHistoricalThemeIds: [],
//           },
//         },
//       }),
//     ),
//   );

//   return db.report.create({
//     data: {
//       datasetId,

//       title: title ?? uniqueValue("Reviewed report"),

//       status,
//       approvedThemeCount: themes.length,
//       totalFeedbackCount,

//       themes: {
//         create: themes.map((theme, index) => ({
//           /*
//            * Required ReportTheme → Theme relation.
//            */
//           theme: {
//             connect: {
//               id: sourceThemes[index].id,
//             },
//           },

//           position: theme.position,
//           name: theme.name,

//           summary: "Snapshot summary captured at report creation.",

//           recurringProblem:
//             "Snapshot recurring problem captured at report creation.",

//           proposedProblemStatement:
//             "Snapshot problem statement captured at report creation.",

//           patternType:
//             theme.patternType ?? calculatePatternType(theme.citations.length),

//           historicalComparison: {
//             summary: "Snapshot historical comparison.",
//             relatedHistoricalThemeIds: [],
//           },

//           supportingFeedbackCount: theme.citations.length,

//           feedbackCitations: {
//             create: theme.citations.map((citation) => ({
//               referenceId: citation.referenceId,

//               feedbackText: citation.feedbackText,

//               source: citation.source ?? "Support ticket",

//               userType: citation.userType ?? "Customer",

//               productArea: citation.productArea ?? "Checkout",

//               feedbackDate: new Date("2026-07-01T10:00:00.000Z"),

//               rating: citation.rating ?? 3,

//               feedbackItem: {
//                 create: {
//                   datasetId,
//                   referenceId: citation.referenceId,
//                   feedbackText: citation.feedbackText,
//                   source: citation.source ?? "Support ticket",
//                   userType: citation.userType ?? "Customer",
//                   productArea: citation.productArea ?? "Checkout",
//                   feedbackDate: new Date("2026-07-01T10:00:00.000Z"),
//                   rating: citation.rating ?? 3,
//                   rowNumber: 1,
//                 },
//               },
//             })),
//           },
//         })),
//       },
//     },

//     include: {
//       themes: {
//         include: {
//           feedbackCitations: true,
//         },
//       },
//     },
//   });
// }

// // export async function createTestReport({
// //   datasetId,
// //   title,
// //   status = ReportStatus.FINAL,
// //   themes,
// // }: {
// //   datasetId: string;
// //   title?: string;
// //   status?: ReportStatus;
// //   themes: Array<{
// //     name: string;
// //     position: number;
// //     patternType?: PatternType;
// //     citations: Array<{
// //       referenceId: string;
// //       feedbackText: string;
// //       source?: string;
// //       userType?: string;
// //       productArea?: string;
// //       rating?: number | null;
// //     }>;
// //   }>;
// // }) {
// //   const totalFeedbackCount = new Set(
// //     themes.flatMap((theme) =>
// //       theme.citations.map((citation) => citation.referenceId),
// //     ),
// //   ).size;

// //   return db.report.create({
// //     data: {
// //       datasetId,

// //       title: title ?? uniqueValue("Reviewed report"),

// //       status,

// //       approvedThemeCount: themes.length,
// //       totalFeedbackCount,

// //       themes: {
// //         create: themes.map((theme) => ({
// //           position: theme.position,
// //           name: theme.name,

// //           summary: "Snapshot summary captured at report creation.",

// //           recurringProblem:
// //             "Snapshot recurring problem captured at report creation.",

// //           proposedProblemStatement:
// //             "Snapshot problem statement captured at report creation.",

// //           patternType:
// //             theme.patternType ?? calculatePatternType(theme.citations.length),

// //           historicalComparison: {
// //             summary: "Snapshot historical comparison.",
// //             relatedHistoricalThemeIds: [],
// //           },

// //           supportingFeedbackCount: theme.citations.length,

// //           feedbackCitations: {
// //             create: theme.citations.map((citation) => ({
// //               referenceId: citation.referenceId,

// //               feedbackText: citation.feedbackText,

// //               source: citation.source ?? "Support ticket",

// //               userType: citation.userType ?? "Customer",

// //               productArea: citation.productArea ?? "Checkout",

// //               feedbackDate: new Date("2026-07-01T10:00:00.000Z"),

// //               rating: citation.rating ?? 3,
// //             })),
// //           },
// //         })) as any,
// //       },
// //     },

// //     include: {
// //       themes: {
// //         include: {
// //           feedbackCitations: true,
// //         },
// //       },
// //     },
// //   });
// // }

// export async function cleanTestDatabase() {
//   /*
//    * Delete child tables before parent tables.
//    *
//    * Adjust model names to match your schema.
//    */

//   await db.reportFeedbackCitation.deleteMany();
//   await db.reportTheme.deleteMany();
//   await db.report.deleteMany();

//   await db.themeReviewEvent.deleteMany();
//   await db.themeFeedback.deleteMany();
//   await db.theme.deleteMany();

//   await db.workflowLog.deleteMany();
//   await db.workflowRun.deleteMany();

//   await db.feedbackItem.deleteMany();
//   await db.dataset.deleteMany();
// }

// function calculatePatternType(feedbackCount: number): PatternType {
//   if (feedbackCount <= 1) {
//     return PatternType.ISOLATED;
//   }

//   if (feedbackCount <= 3) {
//     return PatternType.EMERGING;
//   }

//   return PatternType.RECURRING;
// }
