-- AlterTable
ALTER TABLE "WorkPolicy" ADD COLUMN IF NOT EXISTS "rules" JSONB NOT NULL DEFAULT '{}'::jsonb;
