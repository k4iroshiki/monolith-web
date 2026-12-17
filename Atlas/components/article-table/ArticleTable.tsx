'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Search, Plus, Edit2, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import type { PostSummary, PaginationMeta, AvailableLanguage } from '../../lib/api/posts';
import { apiFetchBrowser } from '../../lib/api/client-browser';
import styles from './ArticleTable.module.css';

// ── Types ──────────────────────────────────────────────────────────────────────

interface ArticleTableProps {
  articles: PostSummary[];
  meta: PaginationMeta | null;
}

// ── Status badge tones ─────────────────────────────────────────────────────────

const STATUS_TONE: Record<string, string> = {
  ACTIVE:   styles.toneGreen,
  ONGOING:  styles.toneAmber,
  DRAFT:    styles.toneNeutral,
  ARCHIVED: styles.toneNeutral,
  RESOLVED: styles.toneNeutral,
  CRITICAL: styles.toneRed,
};

// ── Language badges ────────────────────────────────────────────────────────────

function LangBadges({ langs }: { langs: AvailableLanguage[] }) {
  if (langs.length === 0) return null;
  return (
    <div className={styles.langBadges} aria-label="Available language versions">
      {langs.map((l) => (
        <span key={l.language} className={`${styles.langBadge} ${styles.langBadgeActive}`}>
          {l.language}
        </span>
      ))}
    </div>
  );
}

// ── Skeleton row ───────────────────────────────────────────────────────────────

function SkeletonRow() {
  return (
    <tr className={styles.tr} aria-hidden="true">
      <td className={styles.td}>
        <div className={`${styles.skel} ${styles.skelTitle}`} />
        <div className={`${styles.skel} ${styles.skelSlug}`} />
      </td>
      <td className={styles.td}><div className={`${styles.skel} ${styles.skelBadge}`} /></td>
      <td className={styles.td}><div className={`${styles.skel} ${styles.skelBadge}`} /></td>
      <td className={styles.td}><div className={`${styles.skel} ${styles.skelDate}`} /></td>
      <td className={styles.td} />
    </tr>
  );
}

// ── Delete confirm dialog ──────────────────────────────────────────────────────

interface DeleteDialogProps {
  slug: string;
  title: string;
  onCancel: () => void;
  onDeleted: () => void;
}

function DeleteDialog({ slug, title, onCancel, onDeleted }: DeleteDialogProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onCancel();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      await apiFetchBrowser(`/posts/admin/${slug}`, { method: 'DELETE' });
      onDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
      setDeleting(false);
    }
  }

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
    >
      <div className={styles.dialog}>
        <p id="delete-dialog-title" className={styles.dialogTitle}>Delete article?</p>
        <p className={styles.dialogBody}>
          <strong>&ldquo;{title}&rdquo;</strong> will be permanently deleted. This cannot be undone.
        </p>
        {error && <p className={styles.dialogBody} style={{ color: 'var(--color-danger)' }}>{error}</p>}
        <div className={styles.dialogActions}>
          <button
            ref={cancelRef}
            type="button"
            className={styles.dialogCancel}
            onClick={onCancel}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className={styles.dialogDelete}
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export function ArticleTable({ articles, meta }: ArticleTableProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ slug: string; title: string } | null>(null);

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const search = (e.currentTarget.elements.namedItem('search') as HTMLInputElement).value.trim();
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

  function handleDeleted() {
    setDeleteTarget(null);
    setPending(true);
    router.refresh();
    // Reset pending setelah navigasi selesai
    setTimeout(() => setPending(false), 800);
  }

  const skeletonCount = meta?.limit ?? 6;

  return (
    <>
      {deleteTarget && (
        <DeleteDialog
          slug={deleteTarget.slug}
          title={deleteTarget.title}
          onCancel={() => setDeleteTarget(null)}
          onDeleted={handleDeleted}
        />
      )}

      <div className={styles.container}>
        {/* Header */}
        <div className={styles.headerArea}>
          <div>
            <h1 className={styles.pageTitle}>Articles</h1>
            <p className={styles.pageSubtitle}>
              {meta ? `${meta.total} article${meta.total !== 1 ? 's' : ''}` : 'Blog article management'}
            </p>
          </div>
          <button
            className={styles.newBtn}
            onClick={() => router.push('/articles/new')}
            aria-label="Create new article"
          >
            <Plus size={14} aria-hidden="true" />
            New Article
          </button>
        </div>

        {/* Filter bar */}
        <form onSubmit={handleSearch} className={styles.filterBar} role="search">
          <div className={styles.searchWrap}>
            <Search size={14} className={styles.searchIcon} aria-hidden="true" />
            <input
              name="search"
              type="search"
              placeholder="Search articles…"
              className={styles.searchInput}
              aria-label="Search articles"
              defaultValue={
                typeof window !== 'undefined'
                  ? new URLSearchParams(window.location.search).get('search') ?? ''
                  : ''
              }
            />
          </div>
          <button type="submit" className={styles.filterBtn}>Search</button>
        </form>

        {/* Table */}
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th} scope="col">Article</th>
                <th className={styles.th} scope="col">Category</th>
                <th className={styles.th} scope="col">Status</th>
                <th className={styles.th} scope="col">Created</th>
                <th className={`${styles.th} ${styles.thRight}`} scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pending ? (
                Array.from({ length: skeletonCount }).map((_, i) => <SkeletonRow key={i} />)
              ) : articles.length === 0 ? (
                <tr>
                  <td colSpan={5} className={styles.stateCell}>
                    <p className={styles.stateText}>No articles found.</p>
                  </td>
                </tr>
              ) : (
                articles.map((article) => (
                  <tr key={article.id} className={styles.tr}>
                    <td className={styles.td}>
                      <div className={styles.articleTitle}>{article.title}</div>
                      <div className={styles.articleSlug}>{article.slug}</div>
                      <LangBadges langs={article.availableLanguages ?? []} />
                    </td>
                    <td className={styles.td}>
                      <span className={`${styles.badge} ${styles.toneNeutral}`}>
                        {article.category}
                      </span>
                    </td>
                    <td className={styles.td}>
                      <span className={`${styles.badge} ${STATUS_TONE[article.status] ?? styles.toneNeutral}`}>
                        {article.status}
                      </span>
                    </td>
                    <td className={styles.td}>
                      <span className={styles.articleSlug}>
                        {new Date(article.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric', month: 'short', year: 'numeric',
                        })}
                      </span>
                    </td>
                    <td className={styles.td}>
                      <div className={styles.actionGroup}>
                        <button
                          type="button"
                          className={`${styles.iconBtn} ${styles.iconBtnEdit}`}
                          title="Edit article"
                          aria-label={`Edit ${article.title}`}
                          onClick={() => router.push(`/articles/${article.slug}/edit`)}
                        >
                          <Edit2 size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className={`${styles.iconBtn} ${styles.iconBtnDelete}`}
                          title="Delete article"
                          aria-label={`Delete ${article.title}`}
                          onClick={() => setDeleteTarget({ slug: article.slug, title: article.title })}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className={styles.pagination}>
              <span className={styles.pageInfo}>
                Page {meta.page} of {meta.totalPages}
              </span>
              <div className={styles.pageButtons}>
                <button
                  type="button"
                  className={styles.iconBtn}
                  disabled={!meta.hasPrev}
                  onClick={() => handlePage(meta.page - 1)}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={styles.iconBtn}
                  disabled={!meta.hasNext}
                  onClick={() => handlePage(meta.page + 1)}
                  aria-label="Next page"
                >
                  <ChevronRight size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
