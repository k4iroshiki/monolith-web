import Link from 'next/link';
import { Home, ChevronRight, Code2, Palette, Layers } from 'lucide-react';
import { getSeries } from '@/lib/api/series';
import { SeriesCard } from '@/components/series/listing/series-card/SeriesCard';
import type { PostCategory } from '@/types/post';
import styles from './page.module.css';

interface SeriesPageProps {
  searchParams: Promise<{
    category?: string;
    page?: string;
  }>;
}

// Map category dari URL param (lowercase) ke enum Server (uppercase)
function toPostCategory(value?: string): PostCategory | undefined {
  if (!value) return undefined;
  const upper = value.toUpperCase();
  if (upper === 'DEVELOPMENT' || upper === 'CREATIVITY') return upper;
  return undefined;
}

// ── Series Listing Header ─────────────────────────────────────────────────────

type SeriesListingCategory = 'development' | 'creativity';

const CATEGORY_CONFIG: Record<
  SeriesListingCategory,
  { label: string; title: string; description: string; icon: typeof Code2 }
> = {
  development: {
    label: 'Development',
    title: 'Engineering\nSeries',
    description: 'Multi-part deep dives into building real systems — from architecture to deployment.',
    icon: Code2,
  },
  creativity: {
    label: 'Creativity',
    title: 'Design\nSeries',
    description: 'Sequential design explorations, visual walkthroughs, and creative process documentation.',
    icon: Palette,
  },
};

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

  const uiCategory = params.category?.toLowerCase() as SeriesListingCategory | undefined;
  const cfg = uiCategory ? CATEGORY_CONFIG[uiCategory] : null;

  const title = cfg ? cfg.title : 'All\nSeries';
  const description = cfg
    ? cfg.description
    : 'Curated multi-part collections — case studies, engineering logs, and design walkthroughs.';
  const titleLines = title.split('\n');

  return (
    <div className={styles.page}>
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className={styles.header}>
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <ol className={styles.breadcrumbList} role="list">
            <li className={styles.breadcrumbItem}>
              <Link href="/" className={styles.breadcrumbLink}>
                <Home size={11} aria-hidden="true" />
                <span>Home</span>
              </Link>
            </li>
            <li className={styles.breadcrumbSeparator} aria-hidden="true">
              <ChevronRight size={11} />
            </li>
            <li className={styles.breadcrumbItem}>
              {uiCategory ? (
                <Link href="/series" className={styles.breadcrumbLink}>
                  Series
                </Link>
              ) : (
                <span className={styles.breadcrumbCurrent} aria-current="page">
                  Series
                </span>
              )}
            </li>
            {uiCategory && (
              <>
                <li className={styles.breadcrumbSeparator} aria-hidden="true">
                  <ChevronRight size={11} />
                </li>
                <li className={styles.breadcrumbItem}>
                  <span className={styles.breadcrumbCurrent} aria-current="page">
                    {cfg?.label}
                  </span>
                </li>
              </>
            )}
          </ol>
        </nav>

        <div className={styles.headerBody}>
          <div className={styles.textCol}>
            <div className={styles.eyebrowRow}>
              <span className={`${styles.eyebrow} font-mono`}>
                ARTICLE PLAYLISTS
              </span>
              {cfg && (
                <span className={`${styles.categoryPill} font-mono`}>
                  <cfg.icon size={10} aria-hidden="true" />
                  {cfg.label}
                </span>
              )}
            </div>

            <h1
              className={`${styles.title} font-zzz`}
              aria-label={title.replace('\n', ' ')}
            >
              {titleLines.map((line, i) => (
                <span key={i} className={styles.titleLine}>
                  {line}
                </span>
              ))}
            </h1>

            <p className={`${styles.description} font-body`}>
              {description}
            </p>
          </div>

          <div className={styles.metaCol}>
            <div className={styles.metaDivider} aria-hidden="true" />
            <div className={styles.metaContent}>
              <span className={styles.counter} aria-label={`${totalCount} series available`}>
                <span className={styles.counterDot} aria-hidden="true" />
                <span className={`${styles.counterNumber} font-mono`}>{totalCount}</span>
                <span className={`${styles.counterLabel} font-mono`}>
                  {totalCount === 1 ? 'series' : 'series'}
                </span>
              </span>
              <span className={`${styles.statusLabel} font-mono`}>
                {uiCategory ? `${cfg?.label} series` : 'All series'}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.bottomRule} aria-hidden="true" />
      </header>

      {/* ── Series Grid ────────────────────────────────────────────────────── */}
      {series.length === 0 ? (
        <div className={styles.emptyState}>
          <Layers size={48} className={styles.emptyIcon} aria-hidden="true" />
          <h2 className={`${styles.emptyTitle} font-zzz`}>No series yet</h2>
          <p className={`${styles.emptyText} font-body`}>
            Series collections will appear here once they&apos;re published.
          </p>
        </div>
      ) : (
        <div className={styles.grid}>
          {series.map((s) => (
            <SeriesCard
              key={s.id}
              slug={s.slug}
              title={s.title}
              description={s.description}
              category={s.category.toLowerCase() as 'development' | 'creativity'}
              status={s.status.toLowerCase() as 'active' | 'ongoing' | 'resolved' | 'archived' | 'critical'}
              totalParts={s.totalPosts}
              coverImage={s.coverImage}
              updatedAt={new Date(s.updatedAt).toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
            />
          ))}
        </div>
      )}
    </div>
  );
}
