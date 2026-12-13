import { Suspense } from "react";
import { ListingHeader, type ListingCategory } from "@/components/article/listing/header/Header";
import { ArticleHighlight } from "@/components/article/listing/article-highlight/ArticleHighlight";
import { ArticleList } from "@/components/article/listing/article-list/ArticleList";
import { EmptyStateWrapper } from "@/components/article/listing/empty-state/EmptyStateWrapper";
import { FilterSidebar } from "@/components/article/listing/article-filter/FilterSidebar";
import { ActiveFiltersBar } from "@/components/article/listing/active-filters/ActiveFiltersBar";
import { FilterDrawerClient } from "@/components/article/listing/filter-drawer/FilterDrawerClient";
import { Pagination } from "@/components/article/listing/pagination/Pagination";
import { GridLine } from "@/components/layout/grid/GridLine";
import {
  getArchiveOverviewStats,
  getPostSeriesMap,
  getPosts,
  getTags,
} from "@/lib/api/posts";
import { DEFAULT_ORACLE_LOCALE } from "@/lib/i18n/dictionary";
import type { PostCategory, PostSummary } from "@/types/post";
import styles from "./page.module.css";

interface ArticlesPageProps {
  searchParams: Promise<{
    category?: string;
    tags?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: string;
    page?: string;
  }>;
}

function toPostCategory(value?: string): PostCategory | undefined {
  if (!value) return undefined;
  const upper = value.toUpperCase();
  if (upper === "DEVELOPMENT" || upper === "CREATIVITY") return upper;
  return undefined;
}

function sanitizeSortBy(value?: string): string {
  if (value === "publishedAt" || value === "createdAt" || value === "updatedAt" || value === "title") {
    return value;
  }
  return "publishedAt";
}

function formatArticleDate(iso: string): string {
  return new Intl.DateTimeFormat(DEFAULT_ORACLE_LOCALE === "id" ? "id-ID" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export default async function ArticlesPage({ searchParams }: ArticlesPageProps) {
  const params = await searchParams;

  const category = toPostCategory(params.category);
  const tagSlugs = params.tags
    ? params.tags.split(",").map((s) => s.trim()).filter(Boolean)
    : undefined;
  const search = params.search?.trim() || undefined;
  const sortBy = sanitizeSortBy(params.sortBy);
  const sortOrder: "asc" | "desc" = params.sortOrder === "asc" ? "asc" : "desc";
  const parsedPage = Number(params.page);
  const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? Math.floor(parsedPage) : 1;

  const [postsResult, tagsResult, statsResult, seriesMapResult] =
    await Promise.allSettled([
      getPosts({
        category,
        tags: tagSlugs,
        search,
        sortBy,
        sortOrder,
        page,
        limit: 12,
      }),
      getTags(),
      getArchiveOverviewStats(),
      getPostSeriesMap(),
    ]);

  if (postsResult.status === "rejected") {
    throw postsResult.reason;
  }

  const postsRes = postsResult.value;
  const articles = postsRes.data ?? [];
  const totalPages = postsRes.meta?.totalPages ?? 1;
  const totalResults = postsRes.meta?.total ?? articles.length;

  const tags = tagsResult.status === "fulfilled" ? (tagsResult.value.data ?? []) : [];
  const archiveStats =
    statsResult.status === "fulfilled"
      ? statsResult.value
      : {
          totalArticles: totalResults,
          categoriesCount: 2,
          categoryCounts: [
            { id: "development" as const, category: "DEVELOPMENT" as const, count: 0 },
            { id: "creativity" as const, category: "CREATIVITY" as const, count: 0 },
          ],
          lastUpdatedAt: articles[0]?.updatedAt ?? articles[0]?.publishedAt ?? null,
        };
  const seriesMap =
    seriesMapResult.status === "fulfilled" ? seriesMapResult.value : {};

  const isDefaultSort = sortBy === "publishedAt" && sortOrder === "desc";
  const isUnfilteredFirstPage =
    page === 1 && !category && !tagSlugs?.length && !search && isDefaultSort;

  const highlight = isUnfilteredFirstPage ? articles[0] : undefined;
  const listArticles = highlight ? articles.slice(1) : articles;

  const uiCategory = params.category?.toLowerCase() as ListingCategory | undefined;

  const mapPostToCard = (post: PostSummary) => ({
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category.toLowerCase() as "development" | "creativity",
    status: post.status.toLowerCase() as
      | "active"
      | "ongoing"
      | "resolved"
      | "archived"
      | "critical",
    date: formatArticleDate(post.publishedAt ?? post.createdAt),
    readTime: post.readTime,
    tags: post.tags.map((tag) => tag.slug),
    featured: post.featured,
    imageUrl: post.coverImage,
    series: seriesMap[post.id] ?? null,
  });

  return (
    <div className={styles.page}>
      <ListingHeader
        category={uiCategory}
        totalArticles={archiveStats.totalArticles}
        categoriesCount={archiveStats.categoriesCount}
        lastUpdatedAt={archiveStats.lastUpdatedAt}
      />

      <div className={styles.rail}>
        <div className={styles.mobileFilters}>
          <Suspense fallback={null}>
            <FilterDrawerClient
              tags={tags}
              categoryCounts={archiveStats.categoryCounts}
            />
          </Suspense>
        </div>

        <div className={styles.layout}>
          <div className={styles.main}>
            <Suspense fallback={null}>
              <ActiveFiltersBar tags={tags} totalResults={totalResults} />
            </Suspense>

            {articles.length === 0 ? (
              <EmptyStateWrapper />
            ) : (
              <>
                {highlight && (
                  <ArticleHighlight {...mapPostToCard(highlight)} />
                )}

                {listArticles.length > 0 && (
                  <ArticleList articles={listArticles.map(mapPostToCard)} />
                )}

                <Suspense fallback={null}>
                  <Pagination currentPage={page} totalPages={totalPages} />
                </Suspense>
              </>
            )}
          </div>

          <GridLine
            orientation="vertical"
            origin="top"
            delay={0.1}
            className={styles.verticalDivider}
          />

          <aside className={styles.sidebar}>
            <div className={styles.sidebarSticky}>
              <Suspense fallback={null}>
                <FilterSidebar
                  tags={tags}
                  categoryCounts={archiveStats.categoryCounts}
                />
              </Suspense>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
