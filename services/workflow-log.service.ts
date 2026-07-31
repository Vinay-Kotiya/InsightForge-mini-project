import "server-only";

import { LogLevel, Prisma } from "@/lib/generated/prisma/client";
import { db } from "@/lib/db";

type WorkflowLogInput = {
  workflowRunId: string;
  step: string;
  message: string;
  level?: LogLevel;
  metadata?: Prisma.InputJsonValue;
};

export async function createWorkflowLog({
  workflowRunId,
  step,
  message,
  level = LogLevel.INFO,
  metadata,
}: WorkflowLogInput) {
  return db.workflowLog.create({
    data: {
      workflowRunId,
      step,
      message,
      level,
      ...(metadata !== undefined ? { metadata } : {}),
    },
  });
}

// import "server-only";

// import { LogLevel } from "@/lib/generated/prisma/enums";
// import { db } from "@/lib/db";

// type WorkflowLogInput = {
//   workflowRunId: string;
//   step: string;
//   message: string;
//   level?: LogLevel;
//   metadata?: Record<string, unknown>;
// };

// export async function createWorkflowLog({
//   workflowRunId,
//   step,
//   message,
//   level = LogLevel.INFO,
//   metadata,
// }: WorkflowLogInput) {
//   return db.workflowLog.create({
//     data: {
//       workflowRunId,
//       step,
//       message,
//       level,
//       metadata,
//     },
//   });
// }
