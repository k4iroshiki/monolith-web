import { Suspense } from "react";
import { Layers } from "lucide-react";
import { getSeries, getSeriesPartsPreviewMap } from "@/lib/api/series";
import { DEFAULT_ORACLE_LOCALE, ORACLE_DICTIONARY } from "@/lib/i18n/dictionary";
import { formatDate } from "@/lib/utils";
import {
  SeriesListingHeader,
  type SeriesListingCategory,
} from "@/components/series/listing/header/Header";
import { SeriesList } from "@/components/series/listing/series-list/SeriesList";
import { EmptyState } from "@/components/article/listing/empty-state/EmptyState";
import { Pagination } from "@/components/article/listing/pagination/Pagination";
import type { PostCategory } from "@/types/post";
import styles from "./page.module.css";

interface SeriesPageProps {
  searchParams: Promise<{
    category?: string;
    page?: string;
  }>;
}

function toPostCategory(value?: string): PostCategory | undefined {
  if (!value) return undefined;
  const upper = value.toUpperCase();
  if (upper === "DEVELOPMENT" || upper === "CREATIVITY") return upper;
  return undefined;
}

export default async function SeriesPage({ searchParams }: SeriesPageProps) {
  const params = await searchParams;
  const category = toPostCategory(params.category);
  const parsedPage = Number(params.page);
  const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? Math.floor(parsedPage) : 1;

  const seriesRes = await getSeries({
    category,
    page,
    limit: 12,
  });

  const series = seriesRes.data ?? [];
  const totalSeries = seriesRes.meta?.total ?? series.length;
  const totalPages = seriesRes.meta?.totalPages ?? 1;
  const totalParts = series.reduce((acc, item) => acc + item.totalPosts, 0);

  const partsMap = await getSeriesPartsPreviewMap(series.map((s) => s.slug));

  const uiCategory = params.category?.toLowerCase() as
    | SeriesListingCategory
    | undefined;

  const dict = ORACLE_DICTIONARY[DEFAULT_ORACLE_LOCALE].seriesPage;

  const seriesItems = series.map((s) => ({
    slug: s.slug,
    title: s.title,
    description: s.description,
    category: s.category.toLowerCase() as "development" | "creativity",
    totalParts: s.totalPosts,
    coverImage: s.coverImage,
    updatedAt: formatDate(s.updatedAt),
    parts: partsMap[s.slug] ?? [],
  }));

  return (
    <div className={styles.page}>
      <SeriesListingHeader
        category={uiCategory}
        totalSeries={totalSeries}
        totalParts={totalParts}
      />

      <div className={styles.rail}>
        <div className={styles.content}>
          {seriesItems.length === 0 ? (
            <EmptyState
              title={dict.emptyTitle}
              message={dict.emptyMessage}
              icon={<Layers size={36} aria-hidden="true" />}
            />
          ) : (
            <>
              <SeriesList series={seriesItems} />
              <Suspense fallback={null}>
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  basePath="/series"
                />
              </Suspense>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
