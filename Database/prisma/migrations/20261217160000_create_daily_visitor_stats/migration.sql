-- Daily unique visitor aggregate per site (hash-based estimate).
-- Rollback (kebalikan urutan):
--   DROP TABLE "daily_visitor_stats";
--   DROP TYPE "AnalyticsSite";

CREATE TYPE "AnalyticsSite" AS ENUM ('ORACLE', 'AETHER');

CREATE TABLE "daily_visitor_stats" (
    "id" TEXT NOT NULL,
    "site" "AnalyticsSite" NOT NULL,
    "date" DATE NOT NULL,
    "unique_visitors" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "daily_visitor_stats_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "daily_visitor_stats_site_date_key" ON "daily_visitor_stats"("site", "date");
