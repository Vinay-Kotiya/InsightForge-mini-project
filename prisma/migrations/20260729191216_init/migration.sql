-- CreateEnum
CREATE TYPE "DatasetStatus" AS ENUM ('DRAFT', 'READY', 'PROCESSING', 'COMPLETED', 'PARTIALLY_COMPLETED', 'FAILED');

-- CreateEnum
CREATE TYPE "ThemeStatus" AS ENUM ('GENERATED', 'APPROVED', 'REJECTED', 'MERGED', 'SPLIT');

-- CreateEnum
CREATE TYPE "PatternType" AS ENUM ('ISOLATED', 'EMERGING', 'RECURRING');

-- CreateEnum
CREATE TYPE "WorkflowStatus" AS ENUM ('QUEUED', 'PROCESSING', 'COMPLETED', 'PARTIALLY_COMPLETED', 'FAILED');

-- CreateEnum
CREATE TYPE "LogLevel" AS ENUM ('INFO', 'WARNING', 'ERROR');

-- CreateEnum
CREATE TYPE "ReviewActionType" AS ENUM ('THEME_RENAMED', 'THEMES_MERGED', 'THEME_SPLIT', 'THEME_APPROVED', 'THEME_REJECTED', 'REPORT_SAVED');

-- CreateTable
CREATE TABLE "Dataset" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "originalFileName" TEXT NOT NULL,
    "status" "DatasetStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Dataset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FeedbackItem" (
    "id" TEXT NOT NULL,
    "datasetId" TEXT NOT NULL,
    "referenceId" TEXT NOT NULL,
    "feedbackText" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "userType" TEXT NOT NULL,
    "productArea" TEXT NOT NULL,
    "feedbackDate" TIMESTAMP(3) NOT NULL,
    "rating" DOUBLE PRECISION,
    "rowNumber" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FeedbackItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Theme" (
    "id" TEXT NOT NULL,
    "datasetId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "recurringProblem" TEXT NOT NULL,
    "proposedProblemStatement" TEXT NOT NULL,
    "patternType" "PatternType" NOT NULL,
    "confidence" DOUBLE PRECISION,
    "status" "ThemeStatus" NOT NULL DEFAULT 'GENERATED',
    "historicalComparison" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Theme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ThemeFeedback" (
    "themeId" TEXT NOT NULL,
    "feedbackItemId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ThemeFeedback_pkey" PRIMARY KEY ("themeId","feedbackItemId")
);

-- CreateTable
CREATE TABLE "HistoricalTheme" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "productArea" TEXT NOT NULL,
    "noteDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HistoricalTheme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkflowRun" (
    "id" TEXT NOT NULL,
    "datasetId" TEXT NOT NULL,
    "workflowType" TEXT NOT NULL,
    "status" "WorkflowStatus" NOT NULL DEFAULT 'QUEUED',
    "model" TEXT,
    "promptVersion" TEXT,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkflowRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkflowLog" (
    "id" TEXT NOT NULL,
    "workflowRunId" TEXT NOT NULL,
    "level" "LogLevel" NOT NULL,
    "step" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkflowLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReviewAction" (
    "id" TEXT NOT NULL,
    "datasetId" TEXT NOT NULL,
    "themeId" TEXT,
    "action" "ReviewActionType" NOT NULL,
    "beforeData" JSONB,
    "afterData" JSONB,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReviewAction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SynthesisReport" (
    "id" TEXT NOT NULL,
    "datasetId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "reportData" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SynthesisReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Dataset_status_idx" ON "Dataset"("status");

-- CreateIndex
CREATE INDEX "Dataset_createdAt_idx" ON "Dataset"("createdAt");

-- CreateIndex
CREATE INDEX "FeedbackItem_datasetId_idx" ON "FeedbackItem"("datasetId");

-- CreateIndex
CREATE INDEX "FeedbackItem_source_idx" ON "FeedbackItem"("source");

-- CreateIndex
CREATE INDEX "FeedbackItem_userType_idx" ON "FeedbackItem"("userType");

-- CreateIndex
CREATE INDEX "FeedbackItem_productArea_idx" ON "FeedbackItem"("productArea");

-- CreateIndex
CREATE INDEX "FeedbackItem_feedbackDate_idx" ON "FeedbackItem"("feedbackDate");

-- CreateIndex
CREATE UNIQUE INDEX "FeedbackItem_datasetId_referenceId_key" ON "FeedbackItem"("datasetId", "referenceId");

-- CreateIndex
CREATE INDEX "Theme_datasetId_idx" ON "Theme"("datasetId");

-- CreateIndex
CREATE INDEX "Theme_status_idx" ON "Theme"("status");

-- CreateIndex
CREATE INDEX "ThemeFeedback_feedbackItemId_idx" ON "ThemeFeedback"("feedbackItemId");

-- CreateIndex
CREATE INDEX "HistoricalTheme_productArea_idx" ON "HistoricalTheme"("productArea");

-- CreateIndex
CREATE INDEX "WorkflowRun_datasetId_idx" ON "WorkflowRun"("datasetId");

-- CreateIndex
CREATE INDEX "WorkflowRun_status_idx" ON "WorkflowRun"("status");

-- CreateIndex
CREATE INDEX "WorkflowLog_workflowRunId_idx" ON "WorkflowLog"("workflowRunId");

-- CreateIndex
CREATE INDEX "WorkflowLog_level_idx" ON "WorkflowLog"("level");

-- CreateIndex
CREATE INDEX "ReviewAction_datasetId_idx" ON "ReviewAction"("datasetId");

-- CreateIndex
CREATE INDEX "ReviewAction_themeId_idx" ON "ReviewAction"("themeId");

-- CreateIndex
CREATE INDEX "ReviewAction_action_idx" ON "ReviewAction"("action");

-- CreateIndex
CREATE INDEX "SynthesisReport_datasetId_idx" ON "SynthesisReport"("datasetId");

-- AddForeignKey
ALTER TABLE "FeedbackItem" ADD CONSTRAINT "FeedbackItem_datasetId_fkey" FOREIGN KEY ("datasetId") REFERENCES "Dataset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Theme" ADD CONSTRAINT "Theme_datasetId_fkey" FOREIGN KEY ("datasetId") REFERENCES "Dataset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThemeFeedback" ADD CONSTRAINT "ThemeFeedback_themeId_fkey" FOREIGN KEY ("themeId") REFERENCES "Theme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThemeFeedback" ADD CONSTRAINT "ThemeFeedback_feedbackItemId_fkey" FOREIGN KEY ("feedbackItemId") REFERENCES "FeedbackItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkflowRun" ADD CONSTRAINT "WorkflowRun_datasetId_fkey" FOREIGN KEY ("datasetId") REFERENCES "Dataset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkflowLog" ADD CONSTRAINT "WorkflowLog_workflowRunId_fkey" FOREIGN KEY ("workflowRunId") REFERENCES "WorkflowRun"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewAction" ADD CONSTRAINT "ReviewAction_datasetId_fkey" FOREIGN KEY ("datasetId") REFERENCES "Dataset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewAction" ADD CONSTRAINT "ReviewAction_themeId_fkey" FOREIGN KEY ("themeId") REFERENCES "Theme"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SynthesisReport" ADD CONSTRAINT "SynthesisReport_datasetId_fkey" FOREIGN KEY ("datasetId") REFERENCES "Dataset"("id") ON DELETE CASCADE ON UPDATE CASCADE;
