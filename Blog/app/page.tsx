import { Hero } from "@/components/home/hero/Hero";
import { JournalTab } from "@/components/layout/sidebar/tab/Tab";
import { Featured, type FeaturedArticle } from "@/components/home/featured/Featured";
import { ShortAbout } from "@/components/home/short-about/ShortAbout";
import CategorySection from "@/components/home/category-section/Category";
import { MOCK_FEATURED_ARTICLES } from "@/components/home/category-section/Cateogry.mock";
import { getFeaturedPosts } from "@/lib/api/posts";
import type { PostSummary } from "@/types/post";

/**
 * Map PostSummary (API response) → FeaturedArticle (component prop type).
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

export default async function Home() {
  // ── Featured carousel (real API data) ────────────────────────────────────
  let featuredArticles: FeaturedArticle[] = [];
  try {
    const res = await getFeaturedPosts(5);
    featuredArticles = mapToFeaturedArticles(res.data ?? []);
  } catch {
    // API unavailable — skip featured section silently
  }

  // ── Category section (still mock — Tahap 3 will replace with series) ──────
  const articles = MOCK_FEATURED_ARTICLES;

  return (
    <>
      <JournalTab />
      <Hero />
      {featuredArticles.length > 0 && <Featured articles={featuredArticles} />}
      <ShortAbout />
      <CategorySection articles={articles} />
    </>
  );
}