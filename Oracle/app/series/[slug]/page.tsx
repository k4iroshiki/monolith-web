import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Home, ChevronRight, ArrowUpRight, Layers } from 'lucide-react';
import { getSeriesBySlug, getAllSeriesSlugs } from '@/lib/api/series';
import styles from './page.module.css';

interface SeriesDetailPageProps {
  params: Promise<{ slug: string }>;
}

// Static generation di build time
export async function generateStaticParams() {
  const slugs = await getAllSeriesSlugs();
  return slugs.map((slug) => ({ slug }));
}

export default async function SeriesDetailPage({ params }: SeriesDetailPageProps) {
  const { slug } = await params;

  let series;
  try {
    const res = await getSeriesBySlug(slug);
    series = res.data;
  } catch {
    notFound();
  }

  const formattedDate = new Date(series.updatedAt).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className={styles.page}>
      {/* ── Breadcrumb ─────────────────────────────────────────────────────── */}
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
            <Link href="/series" className={styles.breadcrumbLink}>
              Series
            </Link>
          </li>
          <li className={styles.breadcrumbSeparator} aria-hidden="true">
            <ChevronRight size={11} />
          </li>
          <li className={styles.breadcrumbItem}>
            <span className={styles.breadcrumbCurrent} aria-current="page">
              {series.title}
            </span>
          </li>
        </ol>
      </nav>

      {/* ── Series Header ──────────────────────────────────────────────────── */}
      <header className={styles.header}>
        {series.coverImage && (
          <div className={styles.coverWrapper}>
            <Image
              src={series.coverImage}
              alt={`Cover image for ${series.title}`}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1100px"
              className={styles.coverImage}
            />
            <div className={styles.coverOverlay} aria-hidden="true" />
          </div>
        )}

        <div className={series.coverImage ? styles.contentWithCover : styles.content}>
          <div className={styles.badgeRow}>
            <span className={`${styles.categoryBadge} ${styles[series.category.toLowerCase()]} font-mono`}>
              {series.category.charAt(0) + series.category.slice(1).toLowerCase()}
            </span>
            <span className={`${styles.statusBadge} ${styles[`status-${series.status.toLowerCase()}`]} font-mono`}>
              {series.status.charAt(0) + series.status.slice(1).toLowerCase()}
            </span>
          </div>

          <h1 className={`${styles.title} font-zzz`}>{series.title}</h1>

          <p className={`${styles.description} font-body`}>
            {series.description}
          </p>

          <div className={`${styles.meta} font-mono`}>
            <div className={styles.metaItem}>
              <Layers size={13} aria-hidden="true" />
              <span>
                {series.totalParts} {series.totalParts === 1 ? 'part' : 'parts'}
              </span>
            </div>
            <span className={styles.metaSep} aria-hidden="true" />
            <div className={styles.metaItem}>
              <span>Updated {formattedDate}</span>
            </div>
          </div>
        </div>
      </header>

      {/* ── Playlist ──────────────────────────────────────────────────────── */}
      <section className={styles.playlist}>
        <div className={styles.playlistHeader}>
          <h2 className={`${styles.playlistTitle} font-zzz`}>Playlist</h2>
          <span className={`${styles.playlistCount} font-mono`}>
            {series.totalParts} {series.totalParts === 1 ? 'part' : 'parts'}
          </span>
        </div>

        {series.parts.length === 0 ? (
          <div className={styles.playlistEmpty}>
            <p className={`${styles.playlistEmptyText} font-body`}>
              No articles in this series yet.
            </p>
          </div>
        ) : (
          <ol className={styles.partList} role="list">
            {series.parts.map((part) => (
              <li key={part.post.id} className={styles.partItem}>
                <Link
                  href={`/articles/${part.post.slug}`}
                  className={styles.partLink}
                >
                  <span className={`${styles.partOrder} font-mono`}>
                    {String(part.order).padStart(2, '0')}
                  </span>

                  <div className={styles.partContent}>
                    <h3 className={`${styles.partTitle} font-zzz`}>
                      {part.post.title}
                    </h3>
                    <p className={`${styles.partExcerpt} font-body`}>
                      {part.post.excerpt}
                    </p>
                    <div className={`${styles.partMeta} font-mono`}>
                      <span>
                        {part.post.publishedAt
                          ? new Date(part.post.publishedAt).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : new Date(part.post.createdAt).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                      </span>
                    </div>
                  </div>

                  <ArrowUpRight size={18} className={styles.partArrow} />
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
