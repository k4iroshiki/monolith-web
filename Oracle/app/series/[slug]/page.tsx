import { notFound } from "next/navigation";
import { getSeriesBySlug, getAllSeriesSlugs } from "@/lib/api/series";
import { formatDate } from "@/lib/utils";
import { SeriesHeader } from "@/components/series/detail/series-header/SeriesHeader";
import {
  PartList,
  type SeriesPartItemData,
} from "@/components/series/detail/part-list/PartList";
import styles from "./page.module.css";

interface SeriesDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllSeriesSlugs();
  return slugs.map((slug) => ({ slug }));
}

export default async function SeriesDetailPage({
  params,
}: SeriesDetailPageProps) {
  const { slug } = await params;

  let series;
  try {
    const res = await getSeriesBySlug(slug);
    series = res.data;
  } catch {
    notFound();
  }

  const formattedUpdated = formatDate(series.updatedAt);

  const partItems: SeriesPartItemData[] = series.parts.map((part) => ({
    id: part.post.id,
    order: part.order,
    slug: part.post.slug,
    title: part.post.title,
    excerpt: part.post.excerpt,
    date: formatDate(part.post.publishedAt ?? part.post.createdAt),
    coverImage: part.post.coverImage,
  }));

  return (
    <div className={styles.page}>
      <SeriesHeader
        title={series.title}
        description={series.description}
        category={series.category}
        status={series.status}
        coverImage={series.coverImage}
        totalParts={series.totalParts}
        updatedAt={formattedUpdated}
      />

      <PartList totalParts={series.totalParts} parts={partItems} />
    </div>
  );
}
