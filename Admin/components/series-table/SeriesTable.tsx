'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Layers,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import type { SeriesSummary } from '../../lib/api/series';
import type { PaginationMeta } from '../../lib/api/posts';
import { apiFetchBrowser } from '../../lib/api/client-browser';
import styles from './SeriesTable.module.css';

interface SeriesTableProps {
  series: SeriesSummary[];
  meta: PaginationMeta | null;
}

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
    if (!confirm(`Are you sure you want to delete series "${title}"? Associated articles will remain safe.`)) {
      return;
    }
    setIsDeleting(id);
    try {
      await apiFetchBrowser(`/series/admin/${id}`, { method: 'DELETE' });
      router.refresh();
    } catch (err) {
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
          <h1 className={`${styles.title} font-zzz text-white`}>Case Studies & Series</h1>
          <p className={`${styles.subtitle} text-warm-silver/60 font-body`}>
            Organize articles into sequential roadmaps and learning playlists.
            {meta && <span className="ml-2 font-mono text-warm-silver/40">({meta.total} total)</span>}
          </p>
        </div>
        <Link href="/series/new" className={`${styles.newSeriesBtn} font-zzz font-bold`}>
          <Plus size={18} strokeWidth={2.5} /> New Series
        </Link>
      </div>

      {/* Toolbar */}
      <div className={styles.toolbar}>
        <form onSubmit={handleSearch} className={styles.searchForm}>
          <Search size={16} className={styles.searchIcon} />
          <input
            name="search"
            placeholder="Search series by title or description..."
            defaultValue={typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('search') ?? '' : ''}
            className={`${styles.searchInput} font-body`}
          />
        </form>
      </div>

      {/* Table */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className="font-mono">Series / Case Study</th>
              <th className="font-mono">Category</th>
              <th className="font-mono">Playlist Parts</th>
              <th className="font-mono">Status</th>
              <th className="font-mono text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {series.length === 0 ? (
              <tr>
                <td colSpan={5} className={styles.emptyState}>
                  <Layers size={32} className="mx-auto mb-2 opacity-30" />
                  No series found. Click "New Series" to create your first article playlist.
                </td>
              </tr>
            ) : (
              series.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className={styles.seriesCell}>
                      {item.coverImage ? (
                        <img src={item.coverImage} alt={item.title} className={styles.coverThumb} />
                      ) : (
                        <div className={styles.coverPlaceholder}>
                          <Layers size={18} />
                        </div>
                      )}
                      <div className={styles.seriesInfo}>
                        <Link href={`/series/${item.id}`} className={styles.seriesTitle}>
                          {item.title}
                        </Link>
                        <span className={`${styles.seriesSlug} font-mono`}>
                          /{item.slug} {item.featured && <span className="text-[#8676D9] ml-1">★ Featured</span>}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="font-mono text-xs uppercase text-warm-silver/70">
                      {item.category}
                    </span>
                  </td>
                  <td>
                    <div className={styles.partBadge}>
                      <Layers size={12} />
                      <span>{item.totalPosts} {item.totalPosts === 1 ? 'Part' : 'Parts'}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`${styles.statusBadge} ${['ACTIVE', 'ONGOING', 'RESOLVED'].includes(item.status) ? styles.statusActive : styles.statusDraft} font-mono`}>
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <div className={`${styles.actions} justify-end`}>
                      <Link
                        href={`/series/${item.id}`}
                        className={styles.actionBtn}
                        title="Edit Series & Playlist"
                      >
                        <Edit2 size={16} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id, item.title)}
                        disabled={isDeleting === item.id}
                        className={`${styles.actionBtn} ${styles.deleteBtn}`}
                        title="Delete Series"
                      >
                        <Trash2 size={16} />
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
            <span className="font-mono text-xs text-warm-silver/50">
              Page {meta.page} of {meta.totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => handlePage(meta.page - 1)}
                disabled={!meta.hasPrev}
                className={styles.pageBtn}
              >
                <ChevronLeft size={16} /> Prev
              </button>
              <button
                onClick={() => handlePage(meta.page + 1)}
                disabled={!meta.hasNext}
                className={styles.pageBtn}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
