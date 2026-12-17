'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Plus, Edit2, Trash2, Layers, ChevronLeft, ChevronRight } from 'lucide-react';
import type { SeriesSummary } from '../../lib/api/series';
import type { PaginationMeta } from '../../lib/api/posts';
import { apiFetchBrowser } from '../../lib/api/client-browser';
import styles from './SeriesTable.module.css';

interface SeriesTableProps {
  series: SeriesSummary[];
  meta: PaginationMeta | null;
}

const STATUS_TONE: Record<string, string> = {
  ACTIVE:   styles.toneGreen,
  ONGOING:  styles.toneAmber,
  RESOLVED: styles.toneNeutral,
  DRAFT:    styles.toneNeutral,
  ARCHIVED: styles.toneNeutral,
  CRITICAL: styles.toneNeutral,
};

export function SeriesTable({ series, meta }: SeriesTableProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const search = (e.currentTarget.elements.namedItem('search') as HTMLInputElement).value.trim();
    const params = new URLSearchParams(window.location.search);
    if (search) params.set('search', search);
    else params.delete('search');
    params.set('page', '1');
    router.push(`/series?${params.toString()}`);
  }

  function handlePage(page: number) {
    const params = new URLSearchParams(window.location.search);
    params.set('page', String(page));
    router.push(`/series?${params.toString()}`);
  }

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Delete series "${title}"? Articles will remain safe.`)) return;
    setIsDeleting(id);
    try {
      await apiFetchBrowser(`/series/admin/${id}`, { method: 'DELETE' });
      router.refresh();
    } catch {
      alert('Failed to delete series');
    } finally {
      setIsDeleting(null);
    }
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.headerArea}>
        <div>
          <h1 className={styles.pageTitle}>Series</h1>
          <p className={styles.pageSubtitle}>
            {meta ? `${meta.total} series` : 'Organize articles into sequential playlists'}
          </p>
        </div>
        <Link href="/series/new" className={styles.newBtn} aria-label="Create new series">
          <Plus size={14} aria-hidden="true" />
          New Series
        </Link>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className={styles.searchForm} role="search">
        <div className={styles.searchWrap}>
          <Search size={14} className={styles.searchIcon} aria-hidden="true" />
          <input
            name="search"
            type="search"
            placeholder="Search series…"
            className={styles.searchInput}
            aria-label="Search series"
            defaultValue={
              typeof window !== 'undefined'
                ? new URLSearchParams(window.location.search).get('search') ?? ''
                : ''
            }
          />
        </div>
        <button type="submit" style={{ display: 'none' }} aria-hidden="true">Search</button>
      </form>

      {/* Table */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Series</th>
              <th scope="col">Category</th>
              <th scope="col">Parts</th>
              <th scope="col">Status</th>
              <th scope="col" style={{ textAlign: 'right' }}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {series.length === 0 ? (
              <tr>
                <td colSpan={5} className={styles.emptyState}>
                  <p className={styles.emptyText}>
                    No series found. Create one to organize articles into playlists.
                  </p>
                </td>
              </tr>
            ) : (
              series.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className={styles.seriesCell}>
                      {item.coverImage ? (
                        <img
                          src={item.coverImage}
                          alt=""
                          aria-hidden="true"
                          className={styles.coverThumb}
                        />
                      ) : (
                        <div className={styles.coverPlaceholder} aria-hidden="true">
                          <Layers size={16} />
                        </div>
                      )}
                      <div className={styles.seriesInfo}>
                        <Link href={`/series/${item.id}`} className={styles.seriesTitle}>
                          {item.title}
                        </Link>
                        <span className={styles.seriesSlug}>/{item.slug}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`${styles.badge} ${styles.toneNeutral}`}>
                      {item.category}
                    </span>
                  </td>
                  <td>
                    <span className={`${styles.badge} ${styles.toneNeutral}`}>
                      <Layers size={10} aria-hidden="true" />
                      {item.totalPosts}
                    </span>
                  </td>
                  <td>
                    <span className={`${styles.badge} ${STATUS_TONE[item.status] ?? styles.toneNeutral}`}>
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <Link
                        href={`/series/${item.id}`}
                        className={styles.actionBtn}
                        title="Edit series"
                        aria-label={`Edit ${item.title}`}
                      >
                        <Edit2 size={14} aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id, item.title)}
                        disabled={isDeleting === item.id}
                        className={`${styles.actionBtn} ${styles.deleteBtn}`}
                        title="Delete series"
                        aria-label={`Delete ${item.title}`}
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
                onClick={() => handlePage(meta.page - 1)}
                disabled={!meta.hasPrev}
                className={styles.pageBtn}
                aria-label="Previous page"
              >
                <ChevronLeft size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handlePage(meta.page + 1)}
                disabled={!meta.hasNext}
                className={styles.pageBtn}
                aria-label="Next page"
              >
                <ChevronRight size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
