import type { Metadata } from "next";
import { ScrollRuler, type RulerSection } from "@/components/home/scroll-ruler/ScrollRuler";
import { AboutHero } from "@/components/about/hero/AboutHero";
import { Manifesto } from "@/components/about/manifesto/Manifesto";
import { Pillars, type PillarStats } from "@/components/about/pillars/Pillars";
import { Process } from "@/components/about/process/Process";
import { Author } from "@/components/about/author/Author";
import { Colophon, type ColophonStats } from "@/components/about/colophon/Colophon";
import {
  ClosingCta,
  type LatestArticlePreview,
} from "@/components/about/closing-cta/ClosingCta";
import { getArchiveOverviewStats, getPosts, getTags } from "@/lib/api/posts";
import { getSeries, getSeriesBySlug } from "@/lib/api/series";
import { DEFAULT_ORACLE_LOCALE, ORACLE_DICTIONARY } from "@/lib/i18n/dictionary";
import homeStyles from "../Home.module.css";

const dict = ORACLE_DICTIONARY[DEFAULT_ORACLE_LOCALE].aboutPage;

export const metadata: Metadata = {
  title: dict.metaTitle,
  description: dict.metaDescription,
};

function formatDate(iso: string, locale: "id" | "en" = DEFAULT_ORACLE_LOCALE) {
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export default async function AboutPage() {
  const [archiveRes, latestPostRes, oldestPostRes, seriesListRes, tagsRes] =
    await Promise.allSettled([
      getArchiveOverviewStats(),
      getPosts({ limit: 1, sortBy: "publishedAt", sortOrder: "desc" }),
      getPosts({ limit: 1, sortBy: "publishedAt", sortOrder: "asc" }),
      getSeries({ limit: 50 }),
      getTags(),
    ]);

  const devArticles =
    archiveRes.status === "fulfilled"
      ? (archiveRes.value.categoryCounts.find((c) => c.id === "development")?.count ?? 0)
      : null;
  const creaArticles =
    archiveRes.status === "fulfilled"
      ? (archiveRes.value.categoryCounts.find((c) => c.id === "creativity")?.count ?? 0)
      : null;

  // Count series per pillar based on the categories of articles inside each series
  let devSeries: number | null = null;
  let creaSeries: number | null = null;
  let totalSeries: number | null = null;

  if (seriesListRes.status === "fulfilled") {
    const rawSeries = seriesListRes.value.data ?? [];
    totalSeries = seriesListRes.value.meta?.total ?? rawSeries.length;

    const seriesDetails = await Promise.allSettled(
      rawSeries.map((s) => getSeriesBySlug(s.slug)),
    );

    let devCount = 0;
    let creaCount = 0;
    for (const result of seriesDetails) {
      if (result.status !== "fulfilled" || !result.value.data) continue;
      const parts = result.value.data.parts ?? [];
      if (parts.some((p) => p.post.category === "DEVELOPMENT")) devCount += 1;
      if (parts.some((p) => p.post.category === "CREATIVITY")) creaCount += 1;
    }

    devSeries = devCount;
    creaSeries = creaCount;
  }

  const totalArticles =
    archiveRes.status === "fulfilled" ? archiveRes.value.totalArticles : null;
  const totalTopics =
    tagsRes.status === "fulfilled" ? (tagsRes.value.data?.length ?? 0) : null;

  const oldestPost =
    oldestPostRes.status === "fulfilled" ? (oldestPostRes.value.data?.[0] ?? null) : null;
  const firstPublishedDate = oldestPost
    ? formatDate(oldestPost.publishedAt ?? oldestPost.createdAt)
    : null;

  const latestPost =
    latestPostRes.status === "fulfilled" ? (latestPostRes.value.data?.[0] ?? null) : null;
  const latestArticle: LatestArticlePreview | null = latestPost
    ? {
        title: latestPost.title,
        slug: latestPost.slug,
        date: formatDate(latestPost.publishedAt ?? latestPost.createdAt),
        coverImage: latestPost.coverImage ?? null,
      }
    : null;

  const pillarStats: PillarStats = {
    developmentArticles: devArticles,
    developmentSeries: devSeries,
    creativityArticles: creaArticles,
    creativitySeries: creaSeries,
    hasError:
      archiveRes.status === "rejected" || seriesListRes.status === "rejected",
  };

  const colophonStats: ColophonStats = {
    totalArticles,
    totalSeries,
    totalTopics,
    firstPublishedDate,
    hasError:
      archiveRes.status === "rejected" ||
      seriesListRes.status === "rejected" ||
      tagsRes.status === "rejected",
  };

  const rulerDict = dict.ruler;
  const rulerAriaLabel = ORACLE_DICTIONARY[DEFAULT_ORACLE_LOCALE].ruler.ariaLabel;
  const rulerSections: RulerSection[] = [
    { id: "about-hero", label: rulerDict.hero },
    { id: "manifesto", label: rulerDict.manifesto },
    { id: "pillars", label: rulerDict.pillars },
    { id: "process", label: rulerDict.process },
    { id: "author", label: rulerDict.author },
    { id: "colophon", label: rulerDict.colophon },
    { id: "closing-cta", label: rulerDict.closing },
  ];

  return (
    <div className={homeStyles.homeShell}>
      <div className={homeStyles.contentColumn}>
        <AboutHero />
        <Manifesto />
        <Pillars stats={pillarStats} />
        <Process />
        <Author />
        <Colophon stats={colophonStats} />
        <ClosingCta latestArticle={latestArticle} />
      </div>

      <aside className={homeStyles.rulerLane} aria-label={rulerAriaLabel}>
        <ScrollRuler sections={rulerSections} />
      </aside>
    </div>
  );
}
