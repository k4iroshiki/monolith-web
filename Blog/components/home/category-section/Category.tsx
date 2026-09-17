'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import styles from './Category.module.css';

/**
 * FeaturedArticles / Category Section — Blog Home
 * ─────────────────────────────────────────────────────────────────────────
 * Featured/top articles grouped into two categories (Development, Creativity),
 * switched via a tab control — the "typical blog homepage" pattern requested.
 *
 * ⚠️ SCHEMA ASSUMPTION
 * `Database/prisma/schema.prisma` → model `Post` (per AGENTS.md Bab 5) currently
 * only has: id, title, slug, content, coverImage, published, createdAt, updatedAt.
 * It does NOT yet have `category`, `excerpt`, or `readTimeMinutes`.
 * This component assumes those fields will exist on the API response (Blog never
 * touches Prisma directly — always via NEXT_PUBLIC_API_URL, per AGENTS.md Bab 1/7).
 * Until the schema/API catches up, pass mapped/derived values from the parent,
 * e.g. `excerpt: post.content.slice(0, 140)`.
 *
 * USAGE (Server Component parent, e.g. Blog/app/page.tsx):
 *
 *   const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/posts/featured`);
 *   const posts: FeaturedArticle[] = await res.json();
 *   return <CategorySection articles={posts} />;
 *
 * Color tokens reused from DESIGN-SYSTEM.md Bab 2 (no new ad-hoc colors):
 *   development → Slate Indigo #5C6BC0
 *   creativity  → Soft Violet-Indigo #8676D9 (warmer tint, same accent family)
 *   status RESOLVED → #5C6BC0 · ONGOING → Amber #F5B942
 */

export type ArticleCategory = 'development' | 'creativity';
export type ArticleStatus = 'RESOLVED' | 'ONGOING';

export interface FeaturedArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: ArticleCategory;
  status: ArticleStatus;
  publishedAt: string; // ISO date string
  readTimeMinutes?: number;
  coverImage?: string | null;
}

interface CategoryProps {
  articles: FeaturedArticle[];
  /** True while the parent is fetching from the Server API. */
  isLoading?: boolean;
  /** True if the fetch to the Server API failed. */
  hasError?: boolean;
  /** Called when the visitor taps "TRY AGAIN" in the error state. */
  onRetry?: () => void;
  /** Max cards shown per category. Defaults to 3. */
  maxPerCategory?: number;
  /** Link target for "view all" — defaults to the archive/category index. */
  archiveHref?: string;
}

const TABS: ArticleCategory[] = ['development', 'creativity'];

const CATEGORY_META: Record<ArticleCategory, { label: string; accent: string }> = {
  development: { label: 'Development', accent: 'var(--color-development)' },
  creativity: { label: 'Creativity', accent: 'var(--color-design)' },
};

const STATUS_META: Record<ArticleStatus, { label: string; color: string }> = {
  RESOLVED: { label: 'RESOLVED', color: 'var(--color-badge-completed)' },
  ONGOING: { label: 'ONGOING', color: 'var(--color-badge-active)' },
};

const ENTRANCE = { duration: 0.2, ease: [0.16, 1, 0.3, 1] as const }; // Snappy Entrance token
const EXIT = { duration: 0.18, ease: [0.4, 0, 1, 1] as const }; // Exit token

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function CategorySection({
  articles,
  isLoading = false,
  hasError = false,
  onRetry,
  maxPerCategory = 3,
  archiveHref = '/archive',
}: CategoryProps) {
  const [activeTab, setActiveTab] = useState<ArticleCategory>('development');

  const filtered = useMemo(
    () => articles.filter((article) => article.category === activeTab).slice(0, maxPerCategory),
    [articles, activeTab, maxPerCategory]
  );

  const categoryCounts = useMemo(() => {
  return articles.reduce<Record<ArticleCategory, number>>(
    (acc, article) => {
      acc[article.category] = (acc[article.category] ?? 0) + 1;
      return acc;
    },
    { development: 0, creativity: 0 }
  );
}, [articles]);

  return (
    <section className={styles.section} aria-labelledby="featured-articles-heading">
      <div className={styles.topRule} aria-hidden="true" />
      <div className={styles.header}>
        <div>
          <p className={`${styles.eyebrow} font-mono`}>BY TOPIC</p>
          <h2 id="featured-articles-heading" className={`${styles.title} font-zzz`}>
            Explore the Journal
          </h2>
        </div>

        <Link href={archiveHref} className={`${styles.viewAll} font-mono`}>
          <span>VIEW ARCHIVE</span>
          <ArrowUpRight size={16} className={styles.viewAllArrow} aria-hidden="true" />
        </Link>
      </div>

      <div className={styles.tabs} role="tablist" aria-label="Filter featured articles by category">
{TABS.map((tab) => {
  const meta = CATEGORY_META[tab];
  const isActive = tab === activeTab;
  return (
    <button
      key={tab}
      type="button"
      role="tab"
      aria-selected={isActive}
      className={`${styles.tab} font-mono ${isActive ? styles.tabActive : ''}`}
      onClick={() => setActiveTab(tab)}
      style={{ '--tab-accent': meta.accent } as CSSProperties}
    >
      {meta.label}
      <span className={styles.tabCount}>{categoryCounts[tab]}</span>
      {isActive && (
        <motion.span
          layoutId="category-tab-indicator"
          className={styles.tabIndicator}
          transition={ENTRANCE}
        />
      )}
    </button>
  );
})}
      </div>

      <div className={styles.body}>
        {hasError ? (
          <ErrorState onRetry={onRetry} />
        ) : isLoading ? (
          <LoadingState count={maxPerCategory} />
        ) : filtered.length === 0 ? (
          <EmptyState categoryLabel={CATEGORY_META[activeTab].label} />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              className={styles.grid}
              variants={{
                initial: { opacity: 0, y: 12 },
                animate: { opacity: 1, y: 0, transition: ENTRANCE },
                exit: { opacity: 0, y: -8, transition: EXIT },
              }}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              {filtered.map((article, index) => (
                <ArticleCard key={article.id} article={article} index={index} />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}

function ArticleCard({ article, index }: { article: FeaturedArticle; index: number }) {
  const catMeta = CATEGORY_META[article.category];
  const statusMeta = STATUS_META[article.status];

  return (
    <motion.article
      className={styles.card}
      style={{ '--card-accent': catMeta.accent } as CSSProperties}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...ENTRANCE, delay: index * 0.05 }}
    >
      <Link href={`/articles/${article.slug}`} className={styles.cardLink}>
        <div className={styles.cardHeader}>
          <span
            className={`${styles.badgeStatus} font-mono`}
            style={{ '--status-color': statusMeta.color } as CSSProperties}
          >
            {statusMeta.label}
          </span>
          <span className={`${styles.badgeCategory} font-mono`}>{catMeta.label.toUpperCase()}</span>
        </div>

        {article.coverImage ? (
          <div className={styles.cardMedia}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={article.coverImage} alt="" className={styles.cardImage} loading="lazy" />
          </div>
        ) : null}

        <h3 className={`${styles.cardTitle} font-zzz`}>{article.title}</h3>
        <p className={`${styles.cardExcerpt} font-body`}>{article.excerpt}</p>

        <div className={styles.cardFooter}>
          <span className={`${styles.cardMeta} font-mono`}>
            {formatDate(article.publishedAt)}
          </span>
          <ArrowRight size={16} className={styles.cardAction} aria-hidden="true" />
        </div>
      </Link>
    </motion.article>
  );
}

function LoadingState({ count }: { count: number }) {
  return (
    <div className={styles.grid} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={styles.skeletonCard}>
          <div className={styles.skeletonBadgeRow}>
            <span className={styles.skeletonPill} />
            <span className={styles.skeletonPill} />
          </div>
          <span className={styles.skeletonLine} style={{ width: '85%' }} />
          <span className={styles.skeletonLine} style={{ width: '60%' }} />
          <span className={styles.skeletonLineSm} style={{ width: '40%' }} />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ categoryLabel }: { categoryLabel: string }) {
  return (
    <div className={styles.stateBox} role="status">
      <p className={`${styles.stateText} font-mono`}>
        No articles found for {categoryLabel}. Try another category.
      </p>
    </div>
  );
}

function ErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className={styles.stateBox} role="alert">
      <p className={`${styles.stateText} font-mono`}>Couldn&apos;t load featured articles right now.</p>
      {onRetry && (
        <button type="button" className={`${styles.retryButton} font-mono`} onClick={onRetry}>
          TRY AGAIN
        </button>
      )}
    </div>
  );
}