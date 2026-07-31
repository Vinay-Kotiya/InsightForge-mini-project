/*
  Warnings:

  - You are about to drop the `ReviewAction` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "ReviewAction" DROP CONSTRAINT "ReviewAction_datasetId_fkey";

-- DropForeignKey
ALTER TABLE "ReviewAction" DROP CONSTRAINT "ReviewAction_themeId_fkey";

-- DropTable
DROP TABLE "ReviewAction";

-- CreateTable
CREATE TABLE "ThemeReviewEvent" (
    "id" TEXT NOT NULL,
    "datasetId" TEXT NOT NULL,
    "themeId" TEXT,
    "action" "ReviewActionType" NOT NULL,
    "previousValue" JSONB,
    "newValue" JSONB,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ThemeReviewEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ThemeReviewEvent_datasetId_idx" ON "ThemeReviewEvent"("datasetId");

-- CreateIndex
CREATE INDEX "ThemeReviewEvent_themeId_idx" ON "ThemeReviewEvent"("themeId");

-- CreateIndex
CREATE INDEX "ThemeReviewEvent_action_idx" ON "ThemeReviewEvent"("action");

-- AddForeignKey
ALTER TABLE "ThemeReviewEvent" ADD CONSTRAINT "ThemeReviewEvent_datasetId_fkey" FOREIGN KEY ("datasetId") REFERENCES "Dataset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThemeReviewEvent" ADD CONSTRAINT "ThemeReviewEvent_themeId_fkey" FOREIGN KEY ("themeId") REFERENCES "Theme"("id") ON DELETE SET NULL ON UPDATE CASCADE;
