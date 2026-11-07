import { Hero } from "@/components/home/hero/Hero";
import { JournalTab } from "@/components/layout/sidebar/tab/Tab";
import { Featured, type FeaturedArticle } from "@/components/home/featured/Featured";
import { ShortAbout } from "@/components/home/short-about/ShortAbout";
import CategorySection, { type SeriesCardData } from "@/components/home/category-section/Category";
import { getFeaturedPosts } from "@/lib/api/posts";
import { getFeaturedSeries } from "@/lib/api/series";
import type { PostSummary, SeriesSummary } from "@/types/post";

/**
 * Map PostSummary (API response) → FeaturedArticle (Featured carousel).
 * - category: DEVELOPMENT/CREATIVITY enum → Title Case label
 * - status:   PostStatus → narrowed to ACTIVE/ONGOING/RESOLVED (public API
 *   only returns these three)
 * - date:     publishedAt or createdAt → short format "Aug 12"
 * - slug:     bare slug, Link href assembled in the component
 */
function mapToFeaturedArticles(posts: PostSummary[]): FeaturedArticle[] {
  const categoryMap: Record<string, 'Development' | 'Creativity'> = {
    DEVELOPMENT: 'Development',
    CREATIVITY: 'Creativity',
  };

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short' }).format(new Date(iso));

  return posts.map((post) => ({
    id: post.id,
    title: post.title,
    excerpt: post.excerpt,
    category: categoryMap[post.category] ?? 'Development',
    status: post.status as FeaturedArticle['status'],
    date: formatDate(post.publishedAt ?? post.createdAt),
    slug: post.slug,
    coverImage: post.coverImage,
  }));
}

/**
 * Map SeriesSummary (API response) → SeriesCardData (CategorySection series cards).
 * - category: DEVELOPMENT/CREATIVITY enum → lowercase for component tab filter
 * - status:   PostStatus → narrowed to ACTIVE/ONGOING/RESOLVED
 */
function mapToSeriesCards(series: SeriesSummary[]): SeriesCardData[] {
  const categoryMap: Record<string, 'development' | 'creativity'> = {
    DEVELOPMENT: 'development',
    CREATIVITY: 'creativity',
  };

  return series.map((s) => ({
    id: s.id,
    slug: s.slug,
    title: s.title,
    description: s.description,
    category: categoryMap[s.category] ?? 'development',
    status: s.status as SeriesCardData['status'],
    totalParts: s.totalPosts,
    coverImage: s.coverImage,
    updatedAt: s.updatedAt,
  }));
}

export default async function Home() {
  // ── Featured carousel + Series showcase (real API data, parallel) ────────
  const [featuredRes, seriesRes] = await Promise.allSettled([
    getFeaturedPosts(5),
    getFeaturedSeries(6),
  ]);

  const featuredArticles =
    featuredRes.status === 'fulfilled'
      ? mapToFeaturedArticles(featuredRes.value.data ?? [])
      : [];

  const seriesCards =
    seriesRes.status === 'fulfilled'
      ? mapToSeriesCards(seriesRes.value.data ?? [])
      : [];

  return (
    <>
      <JournalTab />
      <Hero />
      {featuredArticles.length > 0 && <Featured articles={featuredArticles} />}
      <ShortAbout />
      {seriesCards.length > 0 && <CategorySection series={seriesCards} />}
    </>
  );
}