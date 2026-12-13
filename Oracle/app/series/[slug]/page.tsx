import { notFound } from "next/navigation";
import {
  getAllSeriesSlugs,
  getSeriesBySlug,
  getSeriesPartsReadTimeMap,
} from "@/lib/api/series";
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

  const readTimeMap = await getSeriesPartsReadTimeMap(
    series.parts.map((part) => part.post.slug),
  );

  const formattedUpdated = formatDate(series.updatedAt);

  const partItems: SeriesPartItemData[] = series.parts.map((part) => ({
    id: part.post.id,
    order: part.order,
    slug: part.post.slug,
    title: part.post.title,
    excerpt: part.post.excerpt,
    date: formatDate(part.post.publishedAt ?? part.post.createdAt),
    coverImage: part.post.coverImage,
    readTime: readTimeMap[part.post.slug],
  }));

  const firstPartSlug = partItems[0]?.slug ?? null;

  return (
    <div className={styles.page}>
      <SeriesHeader
        title={series.title}
        description={series.description}
        category={series.category}
        coverImage={series.coverImage}
        totalParts={series.totalParts}
        updatedAt={formattedUpdated}
        firstPartSlug={firstPartSlug}
      />

      <PartList totalParts={series.totalParts} parts={partItems} />
    </div>
  );
}
