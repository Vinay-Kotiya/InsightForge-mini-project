/*
  Warnings:

  - The values [THEME_RENAMED,THEMES_MERGED,THEME_SPLIT,THEME_APPROVED,THEME_REJECTED,REPORT_SAVED] on the enum `ReviewActionType` will be removed. If these variants are still used in the database, this will fail.
  - The values [MERGED,SPLIT] on the enum `ThemeStatus` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `afterData` on the `ReviewAction` table. All the data in the column will be lost.
  - You are about to drop the column `beforeData` on the `ReviewAction` table. All the data in the column will be lost.
  - You are about to drop the column `reason` on the `ReviewAction` table. All the data in the column will be lost.
  - You are about to drop the `SynthesisReport` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('DRAFT', 'FINAL');

-- AlterEnum
BEGIN;
CREATE TYPE "ReviewActionType_new" AS ENUM ('RENAMED', 'APPROVED', 'REJECTED', 'MERGED', 'SPLIT', 'REPORT_CREATED');
ALTER TABLE "ReviewAction" ALTER COLUMN "action" TYPE "ReviewActionType_new" USING ("action"::text::"ReviewActionType_new");
ALTER TYPE "ReviewActionType" RENAME TO "ReviewActionType_old";
ALTER TYPE "ReviewActionType_new" RENAME TO "ReviewActionType";
DROP TYPE "public"."ReviewActionType_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "ThemeStatus_new" AS ENUM ('GENERATED', 'APPROVED', 'REJECTED', 'ARCHIVED');
ALTER TABLE "public"."Theme" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Theme" ALTER COLUMN "status" TYPE "ThemeStatus_new" USING ("status"::text::"ThemeStatus_new");
ALTER TYPE "ThemeStatus" RENAME TO "ThemeStatus_old";
ALTER TYPE "ThemeStatus_new" RENAME TO "ThemeStatus";
DROP TYPE "public"."ThemeStatus_old";
ALTER TABLE "Theme" ALTER COLUMN "status" SET DEFAULT 'GENERATED';
COMMIT;

-- DropForeignKey
ALTER TABLE "SynthesisReport" DROP CONSTRAINT "SynthesisReport_datasetId_fkey";

-- DropIndex
DROP INDEX "Theme_status_idx";

-- AlterTable
ALTER TABLE "ReviewAction" DROP COLUMN "afterData",
DROP COLUMN "beforeData",
DROP COLUMN "reason",
ADD COLUMN     "metadata" JSONB,
ADD COLUMN     "newValue" JSONB,
ADD COLUMN     "previousValue" JSONB;

-- DropTable
DROP TABLE "SynthesisReport";

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL,
    "datasetId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" "ReportStatus" NOT NULL DEFAULT 'DRAFT',
    "totalFeedbackCount" INTEGER NOT NULL,
    "approvedThemeCount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReportTheme" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "themeId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "recurringProblem" TEXT NOT NULL,
    "proposedProblemStatement" TEXT NOT NULL,
    "patternType" "PatternType" NOT NULL,
    "supportingFeedbackCount" INTEGER NOT NULL,
    "historicalComparison" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReportTheme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReportFeedbackCitation" (
    "id" TEXT NOT NULL,
    "reportThemeId" TEXT NOT NULL,
    "feedbackItemId" TEXT NOT NULL,
    "referenceId" TEXT NOT NULL,
    "feedbackText" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "userType" TEXT NOT NULL,
    "productArea" TEXT NOT NULL,
    "feedbackDate" TIMESTAMP(3) NOT NULL,
    "rating" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReportFeedbackCitation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Report_datasetId_idx" ON "Report"("datasetId");

-- CreateIndex
CREATE INDEX "Report_datasetId_status_idx" ON "Report"("datasetId", "status");

-- CreateIndex
CREATE INDEX "ReportTheme_reportId_position_idx" ON "ReportTheme"("reportId", "position");

-- CreateIndex
CREATE INDEX "ReportTheme_themeId_idx" ON "ReportTheme"("themeId");

-- CreateIndex
CREATE UNIQUE INDEX "ReportTheme_reportId_themeId_key" ON "ReportTheme"("reportId", "themeId");

-- CreateIndex
CREATE INDEX "ReportFeedbackCitation_feedbackItemId_idx" ON "ReportFeedbackCitation"("feedbackItemId");

-- CreateIndex
CREATE UNIQUE INDEX "ReportFeedbackCitation_reportThemeId_feedbackItemId_key" ON "ReportFeedbackCitation"("reportThemeId", "feedbackItemId");

-- CreateIndex
CREATE INDEX "Theme_datasetId_status_idx" ON "Theme"("datasetId", "status");

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_datasetId_fkey" FOREIGN KEY ("datasetId") REFERENCES "Dataset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReportTheme" ADD CONSTRAINT "ReportTheme_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "Report"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReportTheme" ADD CONSTRAINT "ReportTheme_themeId_fkey" FOREIGN KEY ("themeId") REFERENCES "Theme"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReportFeedbackCitation" ADD CONSTRAINT "ReportFeedbackCitation_reportThemeId_fkey" FOREIGN KEY ("reportThemeId") REFERENCES "ReportTheme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReportFeedbackCitation" ADD CONSTRAINT "ReportFeedbackCitation_feedbackItemId_fkey" FOREIGN KEY ("feedbackItemId") REFERENCES "FeedbackItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
