'use client';

import { useRouter } from 'next/navigation';
import { Search, Filter, Plus, Edit2, Trash2, ExternalLink, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import type { PostSummary, PaginationMeta } from '../../lib/api/posts';
import styles from './ArticleTable.module.css';

interface ArticleTableProps {
  articles: PostSummary[];
  meta: PaginationMeta | null;
}

const STATUS_STYLE: Record<string, string> = {
  ACTIVE: styles.statusPublished,
  ONGOING: styles.statusPublished,
  RESOLVED: styles.statusPublished,
  DRAFT: styles.statusDraft,
  ARCHIVED: styles.statusDraft,
  CRITICAL: styles.statusDraft,
};

export function ArticleTable({ articles, meta }: ArticleTableProps) {
  const router = useRouter();

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const search = (form.elements.namedItem('search') as HTMLInputElement).value.trim();
    const params = new URLSearchParams(window.location.search);
    if (search) params.set('search', search);
    else params.delete('search');
    params.set('page', '1');
    router.push(`/articles?${params.toString()}`);
  }

  function handlePage(page: number) {
    const params = new URLSearchParams(window.location.search);
    params.set('page', String(page));
    router.push(`/articles?${params.toString()}`);
  }

  return (
    <div className={styles.container}>
      <div className={styles.headerArea}>
        <div>
          <h1 className={`${styles.title} font-zzz text-white drop-shadow-sm`}>Articles Management</h1>
          <p className={`${styles.subtitle} text-warm-silver/60 font-body`}>
            Manage, create, and publish your blog articles.
            {meta && <span className="ml-2 font-mono text-warm-silver/40">({meta.total} total)</span>}
          </p>
        </div>
        <button
          className={`${styles.newArticleBtn} font-zzz font-bold`}
          onClick={() => router.push('/articles/new')}
        >
          <Plus size={20} strokeWidth={3} /> New Article
        </button>
      </div>

      <form onSubmit={handleSearch} className={styles.actionRow}>
        <div className={styles.searchBox}>
          <Search size={18} className="text-warm-silver/50" />
          <input
            name="search"
            type="text"
            placeholder="Search articles..."
            className={`${styles.searchInput} text-warm-silver font-body`}
            defaultValue={typeof window !== 'undefined'
              ? new URLSearchParams(window.location.search).get('search') ?? ''
              : ''}
          />
        </div>
        <button type="submit" className={`${styles.filterButton} text-warm-silver font-body`}>
          <Filter size={18} /> Search
        </button>
        <button type="button" className={`${styles.filterButton} text-warm-silver font-body`}>
          <CalendarDays size={18} /> Sort: Newest
        </button>
      </form>

      <div className={styles.tableContainer}>
        {articles.length === 0 ? (
          <div className="py-20 text-center text-warm-silver/40 font-mono text-sm">
            No articles found.
          </div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={`${styles.th} text-warm-silver/60 font-mono`}>Article</th>
                <th className={`${styles.th} text-warm-silver/60 font-mono`}>Category</th>
                <th className={`${styles.th} text-warm-silver/60 font-mono`}>Status</th>
                <th className={`${styles.th} text-warm-silver/60 font-mono`}>Created At</th>
                <th className={`${styles.th} text-warm-silver/60 font-mono text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {articles.map((article) => (
                <tr key={article.id} className={styles.tr}>
                  <td className={styles.td}>
                    <div className={`${styles.articleTitle} font-body font-bold text-white`}>{article.title}</div>
                    <div className={`${styles.articleSlug} font-mono text-warm-silver/50`}>{article.slug}</div>
                  </td>
                  <td className={styles.td}>
                    <span className={`${styles.statusBadge} font-mono`} style={{ opacity: 0.7 }}>
                      {article.category}
                    </span>
                  </td>
                  <td className={styles.td}>
                    <span className={`${styles.statusBadge} ${STATUS_STYLE[article.status] ?? styles.statusDraft} font-mono`}>
                      {['ACTIVE', 'ONGOING', 'RESOLVED'].includes(article.status)
                        ? <ExternalLink size={12} />
                        : <Edit2 size={12} />}
                      {article.status}
                    </span>
                  </td>
                  <td className={styles.td}>
                    <div className="font-mono text-sm text-warm-silver">
                      {new Date(article.createdAt).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric',
                      })}
                    </div>
                  </td>
                  <td className={styles.td}>
                    <div className={`${styles.actionGroup} justify-end`}>
                      <button
                        className={`${styles.iconBtn} ${styles.iconBtnEdit}`}
                        title="Edit"
                        onClick={() => router.push(`/articles/${article.slug}/edit`)}
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        className={`${styles.iconBtn} ${styles.iconBtnDelete}`}
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-white/5 font-mono text-sm text-warm-silver/60">
          <span>Page {meta.page} of {meta.totalPages}</span>
          <div className="flex gap-2">
            <button
              disabled={!meta.hasPrev}
              onClick={() => handlePage(meta.page - 1)}
              className={`${styles.iconBtn} ${!meta.hasPrev ? 'opacity-30 cursor-not-allowed' : ''}`}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              disabled={!meta.hasNext}
              onClick={() => handlePage(meta.page + 1)}
              className={`${styles.iconBtn} ${!meta.hasNext ? 'opacity-30 cursor-not-allowed' : ''}`}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
