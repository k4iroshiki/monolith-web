import type { Metadata } from "next";
import { ScrollRuler, type RulerSection } from "@/components/home/scroll-ruler/ScrollRuler";
import { AboutHero } from "@/components/about/hero/AboutHero";
import { Manifesto } from "@/components/about/manifesto/Manifesto";
import { Pillars, type PillarStats } from "@/components/about/pillars/Pillars";
import { Process } from "@/components/about/process/Process";
import { Author } from "@/components/about/author/Author";
import { Colophon, type ColophonStats } from "@/components/about/colophon/Colophon";
import { ClosingCta } from "@/components/about/closing-cta/ClosingCta";
import { getArchiveOverviewStats, getTags } from "@/lib/api/posts";
import { getSeries } from "@/lib/api/series";
import { DEFAULT_ORACLE_LOCALE, ORACLE_DICTIONARY } from "@/lib/i18n/dictionary";
import homeStyles from "../Home.module.css";

const dict = ORACLE_DICTIONARY[DEFAULT_ORACLE_LOCALE].aboutPage;

export const metadata: Metadata = {
  title: dict.metaTitle,
  description: dict.metaDescription,
};

export default async function AboutPage() {
  const [archiveRes, devSeriesRes, creaSeriesRes, tagsRes] = await Promise.allSettled([
    getArchiveOverviewStats(),
    getSeries({ category: "DEVELOPMENT", limit: 1 }),
    getSeries({ category: "CREATIVITY", limit: 1 }),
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

  const devSeries =
    devSeriesRes.status === "fulfilled" ? (devSeriesRes.value.meta?.total ?? 0) : null;
  const creaSeries =
    creaSeriesRes.status === "fulfilled" ? (creaSeriesRes.value.meta?.total ?? 0) : null;

  const totalArticles =
    archiveRes.status === "fulfilled" ? archiveRes.value.totalArticles : null;
  const totalSeries =
    devSeries !== null && creaSeries !== null ? devSeries + creaSeries : null;
  const totalTopics =
    tagsRes.status === "fulfilled" ? (tagsRes.value.data?.length ?? 0) : null;

  const pillarStats: PillarStats = {
    developmentArticles: devArticles,
    developmentSeries: devSeries,
    creativityArticles: creaArticles,
    creativitySeries: creaSeries,
    hasError:
      archiveRes.status === "rejected" ||
      devSeriesRes.status === "rejected" ||
      creaSeriesRes.status === "rejected",
  };

  const colophonStats: ColophonStats = {
    totalArticles,
    totalSeries,
    totalTopics,
    hasError:
      archiveRes.status === "rejected" ||
      devSeriesRes.status === "rejected" ||
      creaSeriesRes.status === "rejected" ||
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
        <ClosingCta />
      </div>

      <aside className={homeStyles.rulerLane} aria-label={rulerAriaLabel}>
        <ScrollRuler sections={rulerSections} />
      </aside>
    </div>
  );
}
