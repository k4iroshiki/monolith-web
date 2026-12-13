import { Layers } from "lucide-react";
import { getSeries } from "@/lib/api/series";
import { formatDate } from "@/lib/utils";
import {
  SeriesListingHeader,
  type SeriesListingCategory,
} from "@/components/series/listing/header/Header";
import { SeriesList } from "@/components/series/listing/series-list/SeriesList";
import { EmptyState } from "@/components/article/listing/empty-state/EmptyState";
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
  const page = params.page ? Number(params.page) : 1;

  const seriesRes = await getSeries({
    category,
    page,
    limit: 12,
  });

  const series = seriesRes.data ?? [];
  const totalCount = seriesRes.meta?.total ?? 0;
  const uiCategory = params.category?.toLowerCase() as
    | SeriesListingCategory
    | undefined;

  const seriesItems = series.map((s) => ({
    slug: s.slug,
    title: s.title,
    description: s.description,
    category: s.category.toLowerCase() as "development" | "creativity",
    status: s.status.toLowerCase() as
      | "active"
      | "ongoing"
      | "resolved"
      | "archived"
      | "critical",
    totalParts: s.totalPosts,
    coverImage: s.coverImage,
    updatedAt: formatDate(s.updatedAt),
  }));

  return (
    <div className={styles.page}>
      <SeriesListingHeader category={uiCategory} totalCount={totalCount} />

      {seriesItems.length === 0 ? (
        <EmptyState
          title="No series yet"
          message="Series collections will appear here once they're published."
          icon={<Layers size={36} aria-hidden="true" />}
        />
      ) : (
        <SeriesList series={seriesItems} />
      )}
    </div>
  );
}
