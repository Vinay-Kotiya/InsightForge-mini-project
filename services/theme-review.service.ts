import "server-only";

import { ReviewActionType, ThemeStatus } from "@/lib/generated/prisma/enums";
import type { Prisma } from "@/lib/generated/prisma/client";

import { db } from "@/lib/db";
import {
  InvalidThemeReviewError,
  ThemeNotFoundError,
} from "@/lib/review/errors";
import { createThemeSnapshot } from "@/lib/review/snapshots";
import type { MergeThemesInput, SplitThemeInput } from "@/lib/review/schemas";
import { classifyPattern } from "@/lib/synthesis/pattern-classification";

// Rename theme
export async function renameTheme(themeId: string, name: string) {
  const theme = await getReviewableTheme(themeId);

  const normalizedName = name.trim();

  if (theme.name === normalizedName) {
    return theme;
  }

  return db.$transaction(async (transaction) => {
    const updatedTheme = await transaction.theme.update({
      where: {
        id: themeId,
      },
      data: {
        name: normalizedName,
      },
      include: {
        feedbackLinks: {
          include: {
            feedbackItem: true,
          },
        },
      },
    });

    await transaction.themeReviewEvent.create({
      data: {
        datasetId: theme.datasetId,
        themeId: theme.id,
        action: ReviewActionType.RENAMED,
        previousValue: createThemeSnapshot(theme),
        newValue: createThemeSnapshot(updatedTheme),
      },
    });

    return updatedTheme;
  });
}

// Approve or reject theme
export async function updateThemeReviewStatus(
  themeId: string,
  status: "APPROVED" | "REJECTED",
) {
  const theme = await getReviewableTheme(themeId);

  if (theme.status === ThemeStatus.ARCHIVED) {
    throw new InvalidThemeReviewError("Archived themes cannot be reviewed.");
  }

  if (theme.status === status) {
    return theme;
  }

  return db.$transaction(async (transaction) => {
    const updatedTheme = await transaction.theme.update({
      where: {
        id: themeId,
      },
      data: {
        status,
      },
      include: {
        feedbackLinks: {
          include: {
            feedbackItem: true,
          },
        },
      },
    });

    await transaction.themeReviewEvent.create({
      data: {
        datasetId: theme.datasetId,
        themeId: theme.id,
        action:
          status === ThemeStatus.APPROVED
            ? ReviewActionType.APPROVED
            : ReviewActionType.REJECTED,
        previousValue: createThemeSnapshot(theme),
        newValue: createThemeSnapshot(updatedTheme),
      },
    });

    return updatedTheme;
  });
}
// Step 7 — Add merge functionality

// Continue in:

// services/theme-review.service.ts
export async function mergeThemes(datasetId: string, input: MergeThemesInput) {
  const uniqueThemeIds = [...new Set(input.themeIds)];

  if (uniqueThemeIds.length < 2) {
    throw new InvalidThemeReviewError("Select at least two different themes.");
  }

  const sourceThemes = await db.theme.findMany({
    where: {
      id: {
        in: uniqueThemeIds,
      },
      datasetId,
    },
    include: {
      feedbackLinks: {
        include: {
          feedbackItem: true,
        },
      },
    },
  });

  if (sourceThemes.length !== uniqueThemeIds.length) {
    throw new InvalidThemeReviewError(
      "One or more selected themes do not belong to this dataset.",
    );
  }

  if (sourceThemes.some((theme) => theme.status === ThemeStatus.ARCHIVED)) {
    throw new InvalidThemeReviewError("Archived themes cannot be merged.");
  }

  const feedbackById = new Map<
    string,
    {
      id: string;
      referenceId: string;
    }
  >();

  for (const theme of sourceThemes) {
    for (const link of theme.feedbackLinks) {
      feedbackById.set(link.feedbackItem.id, {
        id: link.feedbackItem.id,
        referenceId: link.feedbackItem.referenceId,
      });
    }
  }

  const feedbackItems = [...feedbackById.values()];

  if (feedbackItems.length === 0) {
    throw new InvalidThemeReviewError(
      "Merged themes must contain supporting feedback.",
    );
  }

  const patternType = classifyPattern(feedbackItems.length);

  const historicalThemeIds = collectHistoricalThemeIds(
    sourceThemes.map((theme) => theme.historicalComparison),
  );

  return db.$transaction(async (transaction) => {
    const mergedTheme = await transaction.theme.create({
      data: {
        datasetId,
        name: input.name.trim(),
        summary: input.summary.trim(),
        recurringProblem: input.recurringProblem.trim(),
        proposedProblemStatement: input.proposedProblemStatement.trim(),
        patternType,
        status: ThemeStatus.GENERATED,

        historicalComparison: {
          relatedHistoricalThemeIds: historicalThemeIds,
          summary: "Combined from human-reviewed source themes.",
        },

        feedbackLinks: {
          create: feedbackItems.map((feedbackItem) => ({
            feedbackItem: {
              connect: {
                id: feedbackItem.id,
              },
            },
          })),
        },
      },
      include: {
        feedbackLinks: {
          include: {
            feedbackItem: true,
          },
        },
      },
    });

    await transaction.theme.updateMany({
      where: {
        id: {
          in: uniqueThemeIds,
        },
      },
      data: {
        status: ThemeStatus.ARCHIVED,
      },
    });

    await transaction.themeReviewEvent.create({
      data: {
        datasetId,
        themeId: mergedTheme.id,
        action: ReviewActionType.MERGED,

        previousValue: {
          sourceThemes: sourceThemes.map(createThemeSnapshot),
        },

        newValue: createThemeSnapshot(mergedTheme),

        metadata: {
          sourceThemes: sourceThemes.map((theme) => ({
            id: theme.id,
            name: theme.name,
          })),

          mergedTheme: {
            id: mergedTheme.id,
            name: mergedTheme.name,
          },

          supportingFeedbackCount: feedbackItems.length,
        },

        // metadata: {
        //   sourceThemeIds: uniqueThemeIds,
        //   mergedThemeId: mergedTheme.id,
        //   supportingFeedbackCount: feedbackItems.length,
        // },
      },
    });

    return mergedTheme;
  });
}

// Add helper:

function collectHistoricalThemeIds(values: unknown[]): string[] {
  const ids = new Set<string>();

  for (const value of values) {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      continue;
    }

    const record = value as Record<string, unknown>;

    if (!Array.isArray(record.relatedHistoricalThemeIds)) {
      continue;
    }

    for (const id of record.relatedHistoricalThemeIds) {
      if (typeof id === "string") {
        ids.add(id);
      }
    }
  }

  return [...ids];
}

//  split functionality
export async function splitTheme(themeId: string, input: SplitThemeInput) {
  const sourceTheme = await getReviewableTheme(themeId);

  if (sourceTheme.status === ThemeStatus.ARCHIVED) {
    throw new InvalidThemeReviewError("An archived theme cannot be split.");
  }

  const sourceFeedbackIds = new Set(
    sourceTheme.feedbackLinks.map((link) => link.feedbackItemId),
  );

  validateSplitFeedbackAssignments({
    children: input.children,
    sourceFeedbackIds,
  });

  const createdThemeIds = await db.$transaction(
    async (transaction) => {
      const childIds: string[] = [];

      for (const child of input.children) {
        const uniqueFeedbackIds = [...new Set(child.feedbackItemIds)];

        const createdTheme = await transaction.theme.create({
          data: {
            datasetId: sourceTheme.datasetId,

            name: child.name.trim(),
            summary: child.summary.trim(),

            recurringProblem: child.recurringProblem.trim(),

            proposedProblemStatement: child.proposedProblemStatement.trim(),

            patternType: classifyPattern(uniqueFeedbackIds.length),

            status: ThemeStatus.GENERATED,

            historicalComparison:
              sourceTheme.historicalComparison === null
                ? undefined
                : (sourceTheme.historicalComparison as Prisma.InputJsonValue),

            feedbackLinks: {
              create: uniqueFeedbackIds.map((feedbackItemId) => ({
                feedbackItem: {
                  connect: {
                    id: feedbackItemId,
                  },
                },
              })),
            },
          },

          select: {
            id: true,
          },
        });

        childIds.push(createdTheme.id);
      }

      await transaction.theme.update({
        where: {
          id: sourceTheme.id,
        },
        data: {
          status: ThemeStatus.ARCHIVED,
        },
      });

      await transaction.themeReviewEvent.create({
        data: {
          datasetId: sourceTheme.datasetId,

          themeId: sourceTheme.id,

          action: ReviewActionType.SPLIT,

          previousValue: createThemeSnapshot(sourceTheme),

          newValue: {
            childThemeIds: childIds,
          },

          metadata: {
            sourceThemeId: sourceTheme.id,

            childThemeIds: childIds,
          },
        },
      });

      return childIds;
    },
    {
      maxWait: 30_000,
      timeout: process.env.NODE_ENV === "test" ? 60_000 : 20_000,
    },
  );

  /*
   * Fetch full records after the transaction has
   * committed. This avoids keeping the transaction
   * open while loading nested evidence records.
   */
  return db.theme.findMany({
    where: {
      id: {
        in: createdThemeIds,
      },
    },

    orderBy: {
      createdAt: "asc",
    },

    include: {
      feedbackLinks: {
        include: {
          feedbackItem: true,
        },
      },
    },
  });
}
// export async function splitTheme(themeId: string, input: SplitThemeInput) {
//   const sourceTheme = await getReviewableTheme(themeId);

//   if (sourceTheme.status === ThemeStatus.ARCHIVED) {
//     throw new InvalidThemeReviewError("An archived theme cannot be split.");
//   }

//   const sourceFeedbackIds = new Set(
//     sourceTheme.feedbackLinks.map((link) => link.feedbackItemId),
//   );

//   validateSplitFeedbackAssignments({
//     children: input.children,
//     sourceFeedbackIds,
//   });
//   return db.$transaction(
//     async (transaction) => {
//       const createdThemes = [];

//       for (const child of input.children) {
//         const uniqueFeedbackIds = [...new Set(child.feedbackItemIds)];

//         const createdTheme = await transaction.theme.create({
//           data: {
//             datasetId: sourceTheme.datasetId,
//             name: child.name.trim(),
//             summary: child.summary.trim(),
//             recurringProblem: child.recurringProblem.trim(),
//             proposedProblemStatement: child.proposedProblemStatement.trim(),

//             patternType: classifyPattern(uniqueFeedbackIds.length),

//             status: ThemeStatus.GENERATED,

//             historicalComparison:
//               sourceTheme.historicalComparison === null
//                 ? undefined
//                 : (sourceTheme.historicalComparison as Prisma.InputJsonValue),

//             feedbackLinks: {
//               create: uniqueFeedbackIds.map((feedbackItemId) => ({
//                 feedbackItem: {
//                   connect: {
//                     id: feedbackItemId,
//                   },
//                 },
//               })),
//             },
//           },

//           include: {
//             feedbackLinks: {
//               select: {
//                 feedbackItemId: true,
//               },
//             },
//           },
//           // include: {
//           //   feedbackLinks: {
//           //     include: {
//           //       feedbackItem: true,
//           //     },
//           //   },
//           // },
//         });

//         createdThemes.push(createdTheme);
//       }

//       await transaction.theme.update({
//         where: {
//           id: sourceTheme.id,
//         },
//         data: {
//           status: ThemeStatus.ARCHIVED,
//         },
//       });

//       await transaction.themeReviewEvent.create({
//         data: {
//           datasetId: sourceTheme.datasetId,
//           themeId: sourceTheme.id,
//           action: ReviewActionType.SPLIT,

//           previousValue: createThemeSnapshot(sourceTheme),

//           newValue: {
//             childThemes: createdThemes.map(createThemeSnapshot),
//           },

//           metadata: {
//             sourceThemeId: sourceTheme.id,
//             childThemeIds: createdThemes.map((theme) => theme.id),
//           },
//         },
//       });

//       return createdThemes;
//     },
//     {
//       maxWait: 30_000,
//       timeout: process.env.NODE_ENV === "test" ? 60_000 : 20_000,
//     },
//   );

//   // return db.$transaction(async (transaction) => {
//   //   const createdThemes = [];

//   //   for (const child of input.children) {
//   //     const uniqueFeedbackIds = [...new Set(child.feedbackItemIds)];

//   //     const createdTheme = await transaction.theme.create({
//   //       data: {
//   //         datasetId: sourceTheme.datasetId,
//   //         name: child.name.trim(),
//   //         summary: child.summary.trim(),
//   //         recurringProblem: child.recurringProblem.trim(),
//   //         proposedProblemStatement: child.proposedProblemStatement.trim(),

//   //         patternType: classifyPattern(uniqueFeedbackIds.length),

//   //         status: ThemeStatus.GENERATED,

//   //         historicalComparison:
//   //           sourceTheme.historicalComparison === null
//   //             ? undefined
//   //             : (sourceTheme.historicalComparison as Prisma.InputJsonValue),

//   //         feedbackLinks: {
//   //           create: uniqueFeedbackIds.map((feedbackItemId) => ({
//   //             feedbackItem: {
//   //               connect: {
//   //                 id: feedbackItemId,
//   //               },
//   //             },
//   //           })),
//   //         },
//   //       },
//   //       include: {
//   //         feedbackLinks: {
//   //           include: {
//   //             feedbackItem: true,
//   //           },
//   //         },
//   //       },
//   //     });

//   //     createdThemes.push(createdTheme);
//   //   }

//   //   await transaction.theme.update({
//   //     where: {
//   //       id: sourceTheme.id,
//   //     },
//   //     data: {
//   //       status: ThemeStatus.ARCHIVED,
//   //     },
//   //   });

//   //   await transaction.themeReviewEvent.create({
//   //     data: {
//   //       datasetId: sourceTheme.datasetId,
//   //       themeId: sourceTheme.id,
//   //       action: ReviewActionType.SPLIT,

//   //       previousValue: createThemeSnapshot(sourceTheme),

//   //       newValue: {
//   //         childThemes: createdThemes.map(createThemeSnapshot),
//   //       },

//   //       metadata: {
//   //         sourceThemeId: sourceTheme.id,
//   //         childThemeIds: createdThemes.map((theme) => theme.id),
//   //       },
//   //     },
//   //   });

//   //   return createdThemes;
//   // });
// }

function validateSplitFeedbackAssignments({
  children,
  sourceFeedbackIds,
}: {
  children: SplitThemeInput["children"];
  sourceFeedbackIds: Set<string>;
}) {
  const assignedFeedbackIds = new Set<string>();

  for (const child of children) {
    const uniqueChildFeedbackIds = [...new Set(child.feedbackItemIds)];

    for (const feedbackItemId of uniqueChildFeedbackIds) {
      if (!sourceFeedbackIds.has(feedbackItemId)) {
        throw new InvalidThemeReviewError(
          `Feedback item ${feedbackItemId} does not belong to the source theme.`,
        );
      }

      if (assignedFeedbackIds.has(feedbackItemId)) {
        throw new InvalidThemeReviewError(
          "A feedback item cannot be assigned to more than one split theme.",
        );
      }

      assignedFeedbackIds.add(feedbackItemId);
    }
  }

  if (assignedFeedbackIds.size !== sourceFeedbackIds.size) {
    throw new InvalidThemeReviewError(
      "Every source citation must be assigned to exactly one split theme.",
    );
  }
}
async function getReviewableTheme(themeId: string) {
  const theme = await db.theme.findUnique({
    where: {
      id: themeId,
    },
    include: {
      feedbackLinks: {
        include: {
          feedbackItem: true,
        },
      },
    },
  });

  if (!theme) {
    throw new ThemeNotFoundError(themeId);
  }

  return theme;
}

// export async function archiveTheme(themeId: string) {
//   const theme = await getReviewableTheme(themeId);

//   if (theme.status === ThemeStatus.ARCHIVED) {
//     return theme;
//   }

//   return db.$transaction(async (transaction) => {
//     const archivedTheme = await transaction.theme.update({
//       where: {
//         id: themeId,
//       },
//       data: {
//         status: ThemeStatus.ARCHIVED,
//       },
//       include: {
//         feedbackLinks: {
//           include: {
//             feedbackItem: true,
//           },
//         },
//       },
//     });

//     await transaction.themeReviewEvent.create({
//       data: {
//         datasetId: theme.datasetId,
//         themeId: theme.id,
//         action: ReviewActionType.ARCHIVED,
//         previousValue: createThemeSnapshot(theme),
//         newValue: createThemeSnapshot(archivedTheme),
//         metadata: {
//           archiveReason: "MANUAL",
//         },
//       },
//     });

//     return archivedTheme;
//   });
// }

// export async function restoreTheme(themeId: string) {
//   const theme = await getReviewableTheme(themeId);

//   if (theme.status !== ThemeStatus.ARCHIVED) {
//     throw new InvalidThemeReviewError("Only archived themes can be restored.");
//   }

//   return db.$transaction(async (transaction) => {
//     const restoredTheme = await transaction.theme.update({
//       where: {
//         id: themeId,
//       },
//       data: {
//         status: ThemeStatus.GENERATED,
//       },
//       include: {
//         feedbackLinks: {
//           include: {
//             feedbackItem: true,
//           },
//         },
//       },
//     });

//     await transaction.themeReviewEvent.create({
//       data: {
//         datasetId: theme.datasetId,
//         themeId: theme.id,
//         action: ReviewActionType.RESTORED,
//         previousValue: createThemeSnapshot(theme),
//         newValue: createThemeSnapshot(restoredTheme),
//       },
//     });

//     return restoredTheme;
//   });
// }
