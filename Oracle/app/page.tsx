import { Hero, type HeroEntry, type HeroNextEntry } from "@/components/home/hero/Hero";
import { Featured, type FeaturedArticle } from "@/components/home/featured/Featured";
import { SeriesSection, type SeriesCardData } from "@/components/home/series-section/SeriesSection";
import { ShortAbout } from "@/components/home/short-about/ShortAbout";
import { ScrollRuler, type RulerSection } from "@/components/home/scroll-ruler/ScrollRuler";
import { getFeaturedPosts, getPosts } from "@/lib/api/posts";
import { getFeaturedSeries } from "@/lib/api/series";
import type { PostSummary, SeriesSummary } from "@/types/post";

function formatShortDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

function mapToHeroEntry(post: PostSummary): HeroEntry {
  return {
    title: post.title,
    excerpt: post.excerpt,
    slug: post.slug,
    category: post.category,
    date: formatShortDate(post.publishedAt ?? post.createdAt),
    readTime: post.readTime,
    coverImage: post.coverImage,
  };
}

function mapToFeaturedArticles(posts: PostSummary[]): FeaturedArticle[] {
  const categoryMap: Record<string, "Development" | "Creativity"> = {
    DEVELOPMENT: "Development",
    CREATIVITY: "Creativity",
  };

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short" }).format(
      new Date(iso)
    );

  return posts.map((post) => ({
    id: post.id,
    title: post.title,
    excerpt: post.excerpt,
    category: categoryMap[post.category] ?? "Development",
    status: post.status as FeaturedArticle["status"],
    date: formatDate(post.publishedAt ?? post.createdAt),
    slug: post.slug,
    coverImage: post.coverImage,
  }));
}

function mapToSeriesCards(series: SeriesSummary[]): SeriesCardData[] {
  const categoryMap: Record<string, "development" | "creativity"> = {
    DEVELOPMENT: "development",
    CREATIVITY: "creativity",
  };

  return series.map((s) => ({
    id: s.id,
    slug: s.slug,
    title: s.title,
    description: s.description,
    category: categoryMap[s.category] ?? "development",
    status: s.status as SeriesCardData["status"],
    totalParts: s.totalPosts,
    coverImage: s.coverImage,
    updatedAt: s.updatedAt,
  }));
}

export default async function Home() {
  const [featuredRes, seriesRes, postsRes] = await Promise.allSettled([
    getFeaturedPosts(6),
    getFeaturedSeries(6),
    getPosts({ limit: 5, sortBy: "publishedAt", sortOrder: "desc" }),
  ]);

  const allPosts = postsRes.status === "fulfilled" ? (postsRes.value.data ?? []) : [];
  const latestPost = allPosts[0] ?? null;
  const secondPost = allPosts[1] ?? null;
  const heroEntry = latestPost ? mapToHeroEntry(latestPost) : null;
  const heroNextEntry: HeroNextEntry | null = secondPost
    ? { title: secondPost.title, slug: secondPost.slug }
    : null;

  const rawFeatured =
    featuredRes.status === "fulfilled" ? (featuredRes.value.data ?? []) : [];
  const featuredFiltered = latestPost
    ? rawFeatured.filter((p) => p.id !== latestPost.id)
    : rawFeatured;
  const featuredArticles = mapToFeaturedArticles(featuredFiltered);

  const seriesCards =
    seriesRes.status === "fulfilled"
      ? mapToSeriesCards(seriesRes.value.data ?? [])
      : [];

  const rulerSections: RulerSection[] = [
    { id: "hero", label: "01 Hero" },
    ...(featuredArticles.length > 0 ? [{ id: "featured", label: "02 Featured" }] : []),
    { id: "series", label: "03 Series" },
    { id: "about", label: "04 About" },
  ];

  return (
    <>
      <ScrollRuler sections={rulerSections} />
      <Hero entry={heroEntry} nextEntry={heroNextEntry} />
      {featuredArticles.length > 0 && <Featured articles={featuredArticles} />}
      <SeriesSection series={seriesCards} />
      <ShortAbout />
    </>
  );
}
