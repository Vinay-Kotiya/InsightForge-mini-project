import "server-only";

import {
  DatasetStatus,
  LogLevel,
  ThemeStatus,
  WorkflowStatus,
} from "@/lib/generated/prisma/enums";
import { verifyAllGeneratedThemes } from "@/lib/ai/citations";
import { generateSynthesis } from "@/lib/ai/generate-synthesis";
import { calculateFeedbackMetrics } from "@/lib/analytics/feedback-metrics";
import { db } from "@/lib/db";
import type {
  HistoricalThemeInput,
  SynthesisFeedbackInput,
} from "@/lib/synthesis/types";
import { createWorkflowLog } from "@/services/workflow-log.service";
import { DatasetReviewConflictError } from "@/lib/review/errors";

const WORKFLOW_TYPE = "PRODUCT_FEEDBACK_SYNTHESIS";
const PROMPT_VERSION = "feedback-synthesis-v1";

export async function synthesizeDataset(datasetId: string) {
  const existingReviewCount = await db.themeReviewEvent.count({
    where: {
      datasetId,
    },
  });

  if (existingReviewCount > 0) {
    throw new DatasetReviewConflictError(
      "AI synthesis cannot be rerun after human review has started.",
    );
  }

  const reviewedThemeCount = await db.theme.count({
    where: {
      datasetId,
      status: {
        in: [ThemeStatus.APPROVED, ThemeStatus.REJECTED, ThemeStatus.ARCHIVED],
      },
    },
  });

  if (reviewedThemeCount > 0) {
    throw new DatasetReviewConflictError(
      "AI synthesis cannot replace reviewed themes.",
    );
  }

  const dataset = await db.dataset.findUnique({
    where: {
      id: datasetId,
    },
    include: {
      feedbackItems: {
        orderBy: {
          rowNumber: "asc",
        },
      },
    },
  });

  if (!dataset) {
    throw new DatasetNotFoundError(datasetId);
  }

  if (dataset.feedbackItems.length === 0) {
    throw new DatasetNotReadyError("The dataset has no feedback items.");
  }

  if (dataset.status === DatasetStatus.PROCESSING) {
    throw new DatasetAlreadyProcessingError(datasetId);
  }

  const workflowRun = await db.workflowRun.create({
    data: {
      datasetId,
      workflowType: WORKFLOW_TYPE,
      status: WorkflowStatus.PROCESSING,
      model: process.env.AI_MODEL ?? null,
      promptVersion: PROMPT_VERSION,
      startedAt: new Date(),
    },
  });

  await db.dataset.update({
    where: {
      id: datasetId,
    },
    data: {
      status: DatasetStatus.PROCESSING,
    },
  });

  try {
    await createWorkflowLog({
      workflowRunId: workflowRun.id,
      step: "LOAD_DATASET",
      message: `Loaded ${dataset.feedbackItems.length} feedback items.`,
      metadata: {
        feedbackCount: dataset.feedbackItems.length,
      },
    });

    const historicalThemes = await db.historicalTheme.findMany({
      orderBy: {
        noteDate: "asc",
      },
    });

    await createWorkflowLog({
      workflowRunId: workflowRun.id,
      step: "LOAD_HISTORY",
      message: `Loaded ${historicalThemes.length} historical themes.`,
      metadata: {
        historicalThemeCount: historicalThemes.length,
      },
    });

    const feedbackInput: SynthesisFeedbackInput[] = dataset.feedbackItems.map(
      (feedback) => ({
        id: feedback.id,
        referenceId: feedback.referenceId,
        feedbackText: feedback.feedbackText,
        source: feedback.source,
        userType: feedback.userType,
        productArea: feedback.productArea,
        feedbackDate: feedback.feedbackDate,
        rating: feedback.rating,
      }),
    );

    const historicalInput: HistoricalThemeInput[] = historicalThemes.map(
      (theme) => ({
        id: theme.id,
        title: theme.title,
        description: theme.description,
        productArea: theme.productArea,
        noteDate: theme.noteDate,
      }),
    );

    const metrics = calculateFeedbackMetrics(feedbackInput);

    await createWorkflowLog({
      workflowRunId: workflowRun.id,
      step: "CALCULATE_METRICS",
      message: "Calculated deterministic feedback metrics.",
      metadata: metrics,
    });

    const aiOutput = await generateSynthesis({
      feedbackItems: feedbackInput,
      historicalThemes: historicalInput,
    });

    // console.log(
    //   "Synthesis AI Output :=================================================>",
    //   aiOutput,
    // );

    await createWorkflowLog({
      workflowRunId: workflowRun.id,
      step: "AI_GENERATION",
      message: `AI generated ${aiOutput.themes.length} candidate themes.`,
      metadata: {
        generatedThemeCount: aiOutput.themes.length,
      },
    });

    const verifiedThemes = verifyAllGeneratedThemes(
      aiOutput.themes,
      feedbackInput,
      historicalInput,
    );

    await createWorkflowLog({
      workflowRunId: workflowRun.id,
      step: "VERIFY_CITATIONS",
      message: "All generated feedback and historical citations were verified.",
    });

    const result = await db.$transaction(
      async (transaction) => {
        await transaction.themeFeedback.deleteMany({
          where: {
            theme: {
              datasetId,
              status: ThemeStatus.GENERATED,
            },
          },
        });

        await transaction.theme.deleteMany({
          where: {
            datasetId,
            status: ThemeStatus.GENERATED,
          },
        });

        const createdThemes = [];

        for (const theme of verifiedThemes) {
          const createdTheme = await transaction.theme.create({
            data: {
              datasetId,
              name: theme.name,
              summary: theme.summary,
              recurringProblem: theme.recurringProblem,
              proposedProblemStatement: theme.proposedProblemStatement,
              patternType: theme.patternType,
              status: ThemeStatus.GENERATED,
              historicalComparison: {
                relatedHistoricalThemeIds: theme.relatedHistoricalThemeIds,
                summary: theme.historicalComparisonSummary,
              },
              feedbackLinks: {
                create: theme.citedFeedbackItemIds.map((feedbackItemId) => ({
                  feedbackItem: {
                    connect: {
                      id: feedbackItemId,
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

          createdThemes.push(createdTheme);
        }

        await transaction.dataset.update({
          where: {
            id: datasetId,
          },
          data: {
            status: DatasetStatus.COMPLETED,
          },
        });

        await transaction.workflowRun.update({
          where: {
            id: workflowRun.id,
          },
          data: {
            status: WorkflowStatus.COMPLETED,
            completedAt: new Date(),
          },
        });

        return createdThemes;
      },
      {
        timeout: 20_000,
      },
    );

    await createWorkflowLog({
      workflowRunId: workflowRun.id,
      step: "SAVE_RESULTS",
      message: `Saved ${result.length} verified themes.`,
      metadata: {
        savedThemeCount: result.length,
      },
    });

    return {
      workflowRunId: workflowRun.id,
      datasetId,
      metrics,
      themes: result,
    };
  } catch (error: unknown) {
    await handleFailedWorkflow({
      datasetId,
      workflowRunId: workflowRun.id,
      error,
    });

    throw error;
  }
}

async function handleFailedWorkflow({
  datasetId,
  workflowRunId,
  error,
}: {
  datasetId: string;
  workflowRunId: string;
  error: unknown;
}) {
  // const errorMessage =
  //   error instanceof Error ? error.message : "Unknown synthesis error";

  const errorMessage = getSynthesisErrorMessage(error);

  try {
    await db.$transaction([
      db.dataset.update({
        where: {
          id: datasetId,
        },
        data: {
          status: DatasetStatus.FAILED,
        },
      }),

      db.workflowRun.update({
        where: {
          id: workflowRunId,
        },
        data: {
          status: WorkflowStatus.FAILED,
          completedAt: new Date(),
          errorMessage,
        },
      }),

      db.workflowLog.create({
        data: {
          workflowRunId,
          level: LogLevel.ERROR,
          step: "WORKFLOW_FAILED",
          message: errorMessage,
          metadata: {
            errorName: error instanceof Error ? error.name : "UnknownError",
          },
        },
      }),
    ]);
  } catch (loggingError: unknown) {
    console.error("Failed to record synthesis workflow failure", loggingError);
  }
}

export class DatasetNotFoundError extends Error {
  constructor(datasetId: string) {
    super(`Dataset ${datasetId} was not found.`);
    this.name = "DatasetNotFoundError";
  }
}

export class DatasetNotReadyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatasetNotReadyError";
  }
}

export class DatasetAlreadyProcessingError extends Error {
  constructor(datasetId: string) {
    super(`Dataset ${datasetId} is already processing.`);
    this.name = "DatasetAlreadyProcessingError";
  }
}

function getSynthesisErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) {
    return "Unknown synthesis error";
  }

  const message = error.message.toLowerCase();

  if (
    message.includes("quota") ||
    message.includes("insufficient_quota") ||
    message.includes("credits")
  ) {
    return "The AI provider has insufficient credits or quota.";
  }

  if (
    message.includes("rate limit") ||
    message.includes("rate_limit") ||
    message.includes("429")
  ) {
    return "The AI provider rate limit was reached. Try again later.";
  }

  if (
    message.includes("unauthorized") ||
    message.includes("invalid api key") ||
    message.includes("401")
  ) {
    return "The AI provider API key is invalid.";
  }

  if (
    message.includes("structured output") ||
    message.includes("response format") ||
    message.includes("json schema")
  ) {
    return "The selected AI model does not support the required structured output.";
  }

  return error.message;
}
