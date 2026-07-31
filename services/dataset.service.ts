import "server-only";

import { DatasetStatus } from "@/lib/generated/prisma/enums";
import { db } from "@/lib/db";
import type { ValidatedFeedbackRow } from "@/lib/csv/types";

type CreateDatasetInput = {
  name: string;
  originalFileName: string;
  rows: ValidatedFeedbackRow[];
};

export async function createDatasetWithFeedback(input: CreateDatasetInput) {
  return db.$transaction(async (transaction) => {
    const dataset = await transaction.dataset.create({
      data: {
        name: input.name,
        originalFileName: input.originalFileName,
        status: DatasetStatus.DRAFT,
      },
    });

    await transaction.feedbackItem.createMany({
      data: input.rows.map((row) => ({
        datasetId: dataset.id,
        referenceId: row.referenceId,
        feedbackText: row.feedbackText,
        source: row.source,
        userType: row.userType,
        productArea: row.productArea,
        feedbackDate: new Date(`${row.feedbackDate}T00:00:00.000Z`),
        rating: row.rating,
        rowNumber: row.rowNumber,
      })),
    });

    return transaction.dataset.update({
      where: {
        id: dataset.id,
      },
      data: {
        status: DatasetStatus.READY,
      },
      include: {
        _count: {
          select: {
            feedbackItems: true,
          },
        },
      },
    });
  });
}

export async function getDatasets() {
  return db.dataset.findMany({
    orderBy: {
      updatedAt: "desc",
    },

    select: {
      id: true,
      name: true,
      originalFileName: true,
      status: true,
      createdAt: true,
      updatedAt: true,

      themes: {
        select: {
          id: true,
          status: true,
        },
      },

      _count: {
        select: {
          feedbackItems: true,
          themes: true,
          reports: true,
        },
      },
    },
  });
}

export async function getDatasetById(datasetId: string) {
  return db.dataset.findUnique({
    where: {
      id: datasetId,
    },
    include: {
      feedbackItems: {
        orderBy: {
          rowNumber: "asc",
        },
      },

      themes: {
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
      },

      reviewEvents: {
        orderBy: {
          createdAt: "desc",
        },
        include: {
          theme: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },

      reports: {
        orderBy: {
          createdAt: "desc",
        },
        include: {
          themes: {
            orderBy: {
              position: "asc",
            },
          },
        },
      },

      workflowRuns: {
        orderBy: {
          createdAt: "desc",
        },
        take: 5,
        include: {
          logs: {
            orderBy: {
              createdAt: "asc",
            },
          },
        },
      },

      _count: {
        select: {
          feedbackItems: true,
          themes: true,
          reports: true,
          reviewEvents: true,
        },
      },
    },
  });
}

// export async function getDatasetById(datasetId: string) {
//   return db.dataset.findUnique({
//     where: {
//       id: datasetId,
//     },
//     include: {
//       feedbackItems: {
//         orderBy: {
//           rowNumber: "asc",
//         },
//       },
//       _count: {
//         select: {
//           feedbackItems: true,
//           themes: true,
//           reports: true,
//         },
//       },
//     },
//   });
// }
// export async function getDatasetById(datasetId: string) {
//   return db.dataset.findUnique({
//     where: {
//       id: datasetId,
//     },
//     include: {
//       feedbackItems: {
//         orderBy: {
//           rowNumber: "asc",
//         },
//       },

//       themes: {
//         orderBy: {
//           createdAt: "asc",
//         },
//         include: {
//           feedbackLinks: {
//             include: {
//               feedbackItem: true,
//             },
//             orderBy: {
//               feedbackItem: {
//                 rowNumber: "asc",
//               },
//             },
//           },
//         },
//       },

//       workflowRuns: {
//         orderBy: {
//           createdAt: "desc",
//         },
//         take: 5,
//         include: {
//           logs: {
//             orderBy: {
//               createdAt: "asc",
//             },
//           },
//         },
//       },

//       _count: {
//         select: {
//           feedbackItems: true,
//           themes: true,
//           reports: true,
//         },
//       },
//     },
//   });
// }
