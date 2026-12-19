'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Save, Loader2, Plus, ArrowUp, ArrowDown, Trash2 } from 'lucide-react';
import { apiFetchBrowser } from '../../lib/api/client-browser';
import type { PostSummary, PostCategory, PostStatus } from '../../lib/api/posts';
import type { SeriesDetail } from '../../lib/api/series';
import { ImageUpload } from '../post-form/ImageUpload';
import { BentoSurface } from '@/components/bento-effect/BentoSurface';
import styles from './SeriesForm.module.css';

// ── Schema ─────────────────────────────────────────────────────────────────────

const seriesSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  slug: z.string().min(3).max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers, and hyphens only'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  coverImage: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  category: z.enum(['DEVELOPMENT', 'CREATIVITY'] as const),
  status: z.enum(['DRAFT', 'ACTIVE', 'ONGOING', 'RESOLVED', 'ARCHIVED', 'CRITICAL'] as const),
  featured: z.boolean(),
});

type SeriesFormValues = z.infer<typeof seriesSchema>;

// ── Types ──────────────────────────────────────────────────────────────────────

interface PlaylistItem {
  postId: string;
  title: string;
  slug: string;
}

interface SeriesFormProps {
  initialData?: SeriesDetail;
  availableArticles: PostSummary[];
}

// ── Component ──────────────────────────────────────────────────────────────────

export function SeriesForm({ initialData, availableArticles }: SeriesFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData);
  const [serverError, setServerError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string>('');

  const [playlist, setPlaylist] = useState<PlaylistItem[]>(() => {
    if (initialData?.posts) {
      return [...initialData.posts]
        .sort((a, b) => a.order - b.order)
        .map((sp) => ({ postId: sp.postId, title: sp.post.title, slug: sp.post.slug }));
    }
    return [];
  });

  const [selectedArticleId, setSelectedArticleId] = useState<string>('');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SeriesFormValues>({
    resolver: zodResolver(seriesSchema) as ReturnType<typeof zodResolver>,
    defaultValues: {
      title:       initialData?.title ?? '',
      slug:        initialData?.slug ?? '',
      description: initialData?.description ?? '',
      coverImage:  initialData?.coverImage ?? '',
      category:    initialData?.category ?? 'DEVELOPMENT',
      status:      initialData?.status ?? 'ACTIVE',
      featured:    initialData?.featured ?? false,
    },
  });

  function handleTitleChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!isEdit) {
      const generated = e.target.value
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-');
      setValue('slug', generated, { shouldValidate: true });
    }
  }

  function handleAddArticle() {
    if (!selectedArticleId) return;
    const found = availableArticles.find((a) => a.id === selectedArticleId);
    if (!found) return;
    if (playlist.some((item) => item.postId === found.id)) {
      alert('This article is already in the playlist');
      return;
    }
    setPlaylist((prev) => [...prev, { postId: found.id, title: found.title, slug: found.slug }]);
    setSelectedArticleId('');
  }

  function handleMoveUp(index: number) {
    if (index === 0) return;
    setPlaylist((prev) => {
      const updated = [...prev];
      [updated[index - 1], updated[index]] = [updated[index], updated[index - 1]];
      return updated;
    });
  }

  function handleMoveDown(index: number) {
    if (index === playlist.length - 1) return;
    setPlaylist((prev) => {
      const updated = [...prev];
      [updated[index + 1], updated[index]] = [updated[index], updated[index + 1]];
      return updated;
    });
  }

  function handleRemove(index: number) {
    setPlaylist((prev) => prev.filter((_, i) => i !== index));
  }

  async function onSubmit(values: SeriesFormValues) {
    setServerError(null);
    const payload = {
      ...values,
      coverImage: values.coverImage || undefined,
      postIds: playlist.map((item) => item.postId),
    };
    try {
      if (isEdit && initialData) {
        await apiFetchBrowser(`/series/admin/${initialData.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetchBrowser('/series', { method: 'POST', body: JSON.stringify(payload) });
      }
      router.push('/series');
      router.refresh();
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : 'Failed to save series');
    }
  }

  const unselectedArticles = availableArticles.filter(
    (art) => !playlist.some((p) => p.postId === art.id)
  );

  return (
    <div className={styles.container}>
      {/* Header */}
      <BentoSurface as="header" variant="card" spotlightSize={420} className={styles.header}>
        <button type="button" onClick={() => router.back()} className={styles.backBtn}>
          <ArrowLeft size={14} aria-hidden="true" /> Back
        </button>
        <h1 className={styles.title}>
          {isEdit ? 'Edit Series' : 'New Series'}
        </h1>
      </BentoSurface>

      {serverError && (
        <div className={styles.serverError} role="alert">{serverError}</div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        <div className={styles.grid}>

          {/* ── Left column: metadata ────────────────────────────────────── */}
          <BentoSurface as="div" variant="card" spotlightSize={420} className={styles.card}>
            <div className={styles.cardTitle}>
              Series Details
            </div>

            {/* Title + Slug */}
            <div className={styles.section}>
              <div className={styles.field}>
                <label htmlFor="sf-title" className={styles.label}>Title</label>
                <input
                  id="sf-title"
                  {...register('title', { onChange: handleTitleChange })}
                  className={styles.input}
                  placeholder="e.g. Building Production Monorepo"
                />
                {errors.title && <p className={styles.fieldError}>{errors.title.message}</p>}
              </div>
              <div className={styles.field}>
                <label htmlFor="sf-slug" className={styles.label}>Slug</label>
                <input
                  id="sf-slug"
                  {...register('slug')}
                  className={styles.input}
                  placeholder="building-production-monorepo"
                />
                {errors.slug && <p className={styles.fieldError}>{errors.slug.message}</p>}
              </div>
            </div>

            {/* Description */}
            <div className={styles.section}>
              <div className={styles.field}>
                <label htmlFor="sf-desc" className={styles.label}>Description</label>
                <textarea
                  id="sf-desc"
                  {...register('description')}
                  className={`${styles.input} ${styles.textarea}`}
                  rows={4}
                  placeholder="Describe what readers will learn throughout this series…"
                />
                {errors.description && <p className={styles.fieldError}>{errors.description.message}</p>}
              </div>
            </div>

            {/* Category + Status */}
            <div className={styles.section}>
              <div className={styles.sectionRow}>
                <div className={styles.field}>
                  <label htmlFor="sf-category" className={styles.label}>Category</label>
                  <select id="sf-category" {...register('category')} className={styles.select}>
                    {(['DEVELOPMENT', 'CREATIVITY'] as PostCategory[]).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className={styles.field}>
                  <label htmlFor="sf-status" className={styles.label}>Status</label>
                  <select id="sf-status" {...register('status')} className={styles.select}>
                    {(['DRAFT', 'ACTIVE', 'ONGOING', 'RESOLVED', 'ARCHIVED', 'CRITICAL'] as PostStatus[]).map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Cover image */}
            <div className={styles.section}>
              <div className={styles.field}>
                <label className={styles.label}>Cover Image</label>
                <ImageUpload
                  value={watch('coverImage') ?? ''}
                  onChange={(url) => setValue('coverImage', url, { shouldValidate: true })}
                  onError={(msg) => setUploadError(msg)}
                />
                {uploadError && <p className={styles.fieldError}>{uploadError}</p>}
                {errors.coverImage && <p className={styles.fieldError}>{errors.coverImage.message}</p>}
              </div>
            </div>

            {/* Featured + Submit */}
            <div className={styles.section}>
              <div className={styles.checkboxField}>
                <input
                  {...register('featured')}
                  type="checkbox"
                  id="sf-featured"
                  className={styles.checkbox}
                />
                <label htmlFor="sf-featured" className={styles.checkboxLabel}>
                  Feature this series on homepage
                </label>
              </div>

              <button type="submit" disabled={isSubmitting} className={styles.submitBtn}>
                {isSubmitting ? (
                  <><Loader2 size={14} className={styles.spinner} aria-hidden="true" /> Saving…</>
                ) : (
                  <><Save size={14} aria-hidden="true" /> {isEdit ? 'Save Series' : 'Create Series'}</>
                )}
              </button>
            </div>
          </BentoSurface>

          {/* ── Right column: playlist builder ───────────────────────────── */}
          <BentoSurface as="div" variant="card" spotlightSize={420} className={styles.card}>
            <div className={styles.cardTitle}>
              <span>Playlist</span>
              <span className={styles.cardTag}>{playlist.length} part{playlist.length !== 1 ? 's' : ''}</span>
            </div>

            {/* Article picker */}
            <div className={styles.section}>
              <div className={styles.playlistPicker}>
                <select
                  value={selectedArticleId}
                  onChange={(e) => setSelectedArticleId(e.target.value)}
                  className={styles.select}
                  aria-label="Select article to add"
                >
                  <option value="">Select an article to add…</option>
                  {unselectedArticles.map((article) => (
                    <option key={article.id} value={article.id}>
                      [{article.category}] {article.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddArticle}
                  disabled={!selectedArticleId}
                  className={styles.addBtn}
                >
                  <Plus size={13} aria-hidden="true" /> Add Part
                </button>
              </div>
            </div>

            {/* Playlist items */}
            <div className={styles.section}>
              {playlist.length === 0 ? (
                <div className={styles.emptyPlaylist}>
                  <p>No articles added yet. Select one above to build the playlist.</p>
                </div>
              ) : (
                <div className={styles.playlistList}>
                  {playlist.map((item, index) => (
                    <div key={item.postId} className={styles.playlistItem}>
                      <div className={styles.itemLeft}>
                        <span className={styles.orderBadge}>Part {index + 1}</span>
                        <span className={styles.itemTitle} title={item.title}>{item.title}</span>
                      </div>
                      <div className={styles.itemControls}>
                        <button
                          type="button"
                          onClick={() => handleMoveUp(index)}
                          disabled={index === 0}
                          className={styles.controlBtn}
                          aria-label="Move up"
                        >
                          <ArrowUp size={13} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveDown(index)}
                          disabled={index === playlist.length - 1}
                          className={styles.controlBtn}
                          aria-label="Move down"
                        >
                          <ArrowDown size={13} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemove(index)}
                          className={`${styles.controlBtn} ${styles.removeBtn}`}
                          aria-label={`Remove ${item.title} from playlist`}
                        >
                          <Trash2 size={13} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </BentoSurface>

        </div>
      </form>
    </div>
  );
}
