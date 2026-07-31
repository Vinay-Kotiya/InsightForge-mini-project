/*
  Warnings:

  - The values [ARCHIVED,RESTORED] on the enum `ReviewActionType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ReviewActionType_new" AS ENUM ('RENAMED', 'APPROVED', 'REJECTED', 'MERGED', 'SPLIT', 'REPORT_CREATED');
ALTER TABLE "ThemeReviewEvent" ALTER COLUMN "action" TYPE "ReviewActionType_new" USING ("action"::text::"ReviewActionType_new");
ALTER TYPE "ReviewActionType" RENAME TO "ReviewActionType_old";
ALTER TYPE "ReviewActionType_new" RENAME TO "ReviewActionType";
DROP TYPE "public"."ReviewActionType_old";
COMMIT;
