-- Bilingual posts: ContentLanguage + translation group.
-- Rollback (kebalikan urutan):
--   DROP INDEX series_posts_series_id_translation_group_id_key;
--   DROP INDEX series_posts_series_id_order_idx;
--   CREATE UNIQUE INDEX series_posts_series_id_order_key ON series_posts(series_id, order);
--   ALTER TABLE series_posts DROP COLUMN translation_group_id;
--   DROP INDEX posts_translation_group_id_language_key;
--   DROP INDEX posts_translation_group_id_idx;
--   ALTER TABLE posts DROP COLUMN translation_group_id;
--   ALTER TABLE posts DROP COLUMN language;
--   DROP TYPE ContentLanguage;

CREATE TYPE "ContentLanguage" AS ENUM ('ID', 'EN');

ALTER TABLE "posts" ADD COLUMN "language" "ContentLanguage" NOT NULL DEFAULT 'ID';
ALTER TABLE "posts" ADD COLUMN "translation_group_id" TEXT;

-- Backfill: setiap artikel lama menjadi grup terjemahan satu-anggota sendiri.
UPDATE "posts" SET "translation_group_id" = 'legacy-' || "id";

ALTER TABLE "posts" ALTER COLUMN "translation_group_id" SET NOT NULL;

CREATE INDEX "posts_translation_group_id_idx" ON "posts"("translation_group_id");
CREATE UNIQUE INDEX "posts_translation_group_id_language_key" ON "posts"("translation_group_id", "language");

ALTER TABLE "series_posts" ADD COLUMN "translation_group_id" TEXT;

UPDATE "series_posts"
SET "translation_group_id" = "posts"."translation_group_id"
FROM "posts"
WHERE "posts"."id" = "series_posts"."post_id";

ALTER TABLE "series_posts" ALTER COLUMN "translation_group_id" SET NOT NULL;

-- order kini unik per (series, translation group), bukan per (series, order),
-- agar versi ID dan EN dari bagian yang sama berbagi urutan.
DROP INDEX IF EXISTS "series_posts_series_id_order_key";
CREATE INDEX "series_posts_series_id_order_idx" ON "series_posts"("series_id", "order");
CREATE UNIQUE INDEX "series_posts_series_id_translation_group_id_key" ON "series_posts"("series_id", "translation_group_id");
