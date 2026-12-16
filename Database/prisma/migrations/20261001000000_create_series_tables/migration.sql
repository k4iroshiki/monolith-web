-- Membuat tabel series dan series_posts.
-- Tabel ini sebelumnya dibuat via `prisma db push` tanpa migration.
-- Migration ini mengisi gap agar fresh deploy dari nol bisa berjalan.
-- Rollback: DROP TABLE series_posts; DROP TABLE series;

CREATE TABLE "series" (
    "id"          TEXT NOT NULL,
    "title"       TEXT NOT NULL,
    "slug"        TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "cover_image" TEXT,
    "category"    "PostCategory" NOT NULL,
    "status"      "PostStatus" NOT NULL DEFAULT 'ACTIVE',
    "featured"    BOOLEAN NOT NULL DEFAULT false,
    "created_at"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at"  TIMESTAMP(3) NOT NULL,

    CONSTRAINT "series_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "series_posts" (
    "id"        TEXT NOT NULL,
    "series_id" TEXT NOT NULL,
    "post_id"   TEXT NOT NULL,
    "order"     INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "series_posts_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE UNIQUE INDEX "series_slug_key"               ON "series"("slug");
CREATE UNIQUE INDEX "series_posts_series_id_post_id_key" ON "series_posts"("series_id", "post_id");
CREATE UNIQUE INDEX "series_posts_series_id_order_key"   ON "series_posts"("series_id", "order");

-- Foreign Keys
ALTER TABLE "series_posts"
    ADD CONSTRAINT "series_posts_series_id_fkey"
    FOREIGN KEY ("series_id") REFERENCES "series"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "series_posts"
    ADD CONSTRAINT "series_posts_post_id_fkey"
    FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
