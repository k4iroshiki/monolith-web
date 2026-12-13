import { Hero, type HeroEntry, type HeroNextEntry } from "@/components/home/hero/Hero";
import { Featured, type FeaturedArticle } from "@/components/home/featured/Featured";
import { SeriesSection, type SeriesCardData } from "@/components/home/series-section/SeriesSection";
import { ShortAbout } from "@/components/home/short-about/ShortAbout";
import { ScrollRuler, type RulerSection } from "@/components/home/scroll-ruler/ScrollRuler";
import { getFeaturedPosts, getPosts } from "@/lib/api/posts";
import { getSeries, getSeriesBySlug } from "@/lib/api/series";
import { DEFAULT_ORACLE_LOCALE, ORACLE_DICTIONARY } from "@/lib/i18n/dictionary";
import type { PostSummary } from "@/types/post";
import homeStyles from "./Home.module.css";

function formatShortDate(iso: string, locale: "id" | "en" = DEFAULT_ORACLE_LOCALE) {
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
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
    new Intl.DateTimeFormat(DEFAULT_ORACLE_LOCALE === "id" ? "id-ID" : "en-US", {
      day: "numeric",
      month: "short",
    }).format(new Date(iso));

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

export default async function Home() {
  const [featuredRes, seriesRes, postsRes] = await Promise.allSettled([
    getFeaturedPosts(6),
    getSeries({ limit: 4 }),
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

  // Fetch ordered parts per series so Home renders numbered parts connected by grid lines
  const rawSeries = seriesRes.status === "fulfilled" ? (seriesRes.value.data ?? []) : [];
  const seriesDetails = await Promise.allSettled(
    rawSeries.map((s) => getSeriesBySlug(s.slug))
  );

  const seriesCards: SeriesCardData[] = rawSeries.map((s, idx) => {
    const detail = seriesDetails[idx];
    const parts =
      detail?.status === "fulfilled" && detail.value.data?.parts
        ? detail.value.data.parts.map((p) => ({
            order: p.order,
            title: p.post.title,
            slug: p.post.slug,
          }))
        : [];

    return {
      id: s.id,
      slug: s.slug,
      title: s.title,
      description: s.description,
      category: s.category === "CREATIVITY" ? "creativity" : "development",
      status: s.status as SeriesCardData["status"],
      totalParts: s.totalPosts,
      parts,
      updatedAt: s.updatedAt,
    };
  });

  const rulerDict = ORACLE_DICTIONARY[DEFAULT_ORACLE_LOCALE].ruler;
  const rulerSections: RulerSection[] = [
    { id: "hero", label: rulerDict.hero },
    ...(featuredArticles.length > 0 ? [{ id: "featured", label: rulerDict.featured }] : []),
    ...(seriesCards.length > 0 ? [{ id: "series", label: rulerDict.series }] : []),
    { id: "about", label: rulerDict.about },
  ];

  return (
    <div className={homeStyles.homeShell}>
      <div className={homeStyles.contentColumn}>
        <Hero entry={heroEntry} nextEntry={heroNextEntry} />
        {featuredArticles.length > 0 && <Featured articles={featuredArticles} />}
        {seriesCards.length > 0 && <SeriesSection series={seriesCards} />}
        <ShortAbout />
      </div>

      <aside className={homeStyles.rulerLane} aria-label={rulerDict.ariaLabel}>
        <ScrollRuler sections={rulerSections} />
      </aside>
    </div>
  );
}
