'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  Save,
  Loader2,
  Plus,
  ArrowUp,
  ArrowDown,
  Trash2,
  Layers,
} from 'lucide-react';
import { apiFetchBrowser } from '../../lib/api/client-browser';
import type { PostSummary, PostCategory, PostStatus } from '../../lib/api/posts';
import type { SeriesDetail } from '../../lib/api/series';
import { ImageUpload } from '../post-form/ImageUpload';
import styles from './SeriesForm.module.css';

const seriesSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  slug: z
    .string()
    .min(3)
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers, and hyphens only'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  coverImage: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  category: z.enum(['DEVELOPMENT', 'CREATIVITY'] as const),
  status: z.enum(['DRAFT', 'ACTIVE', 'ONGOING', 'RESOLVED', 'ARCHIVED', 'CRITICAL'] as const),
  featured: z.boolean(),
});

type SeriesFormValues = z.infer<typeof seriesSchema>;

interface PlaylistItem {
  postId: string;
  title: string;
  slug: string;
}

interface SeriesFormProps {
  initialData?: SeriesDetail;
  availableArticles: PostSummary[];
}

export function SeriesForm({ initialData, availableArticles }: SeriesFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData);
  const [serverError, setServerError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string>('');
  
  // State urutan playlist
  const [playlist, setPlaylist] = useState<PlaylistItem[]>(() => {
    if (initialData?.posts) {
      return [...initialData.posts]
        .sort((a, b) => a.order - b.order)
        .map((sp) => ({
          postId: sp.postId,
          title: sp.post.title,
          slug: sp.post.slug,
        }));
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
      title: initialData?.title ?? '',
      slug: initialData?.slug ?? '',
      description: initialData?.description ?? '',
      coverImage: initialData?.coverImage ?? '',
      category: initialData?.category ?? 'DEVELOPMENT',
      status: initialData?.status ?? 'ACTIVE',
      featured: initialData?.featured ?? false,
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

  // Playlist handlers
  function handleAddArticle() {
    if (!selectedArticleId) return;
    const found = availableArticles.find((a) => a.id === selectedArticleId);
    if (!found) return;

    if (playlist.some((item) => item.postId === found.id)) {
      alert('This article is already in the playlist');
      return;
    }

    setPlaylist((prev) => [
      ...prev,
      {
        postId: found.id,
        title: found.title,
        slug: found.slug,
      },
    ]);
    setSelectedArticleId('');
  }

  function handleMoveUp(index: number) {
    if (index === 0) return;
    setPlaylist((prev) => {
      const updated = [...prev];
      const temp = updated[index - 1];
      updated[index - 1] = updated[index];
      updated[index] = temp;
      return updated;
    });
  }

  function handleMoveDown(index: number) {
    if (index === playlist.length - 1) return;
    setPlaylist((prev) => {
      const updated = [...prev];
      const temp = updated[index + 1];
      updated[index + 1] = updated[index];
      updated[index] = temp;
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
        await apiFetchBrowser('/series', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      router.push('/series');
      router.refresh();
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : 'Failed to save series');
    }
  }

  // Articles yang belum ada di playlist untuk dropdown
  const unselectedArticles = availableArticles.filter(
    (art) => !playlist.some((p) => p.postId === art.id)
  );

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <button type="button" onClick={() => router.back()} className={styles.backBtn}>
          <ArrowLeft size={16} /> Back
        </button>
        <h1 className={`${styles.title} font-zzz text-white`}>
          {isEdit ? 'Edit Series & Playlist' : 'New Series / Case Study'}
        </h1>
      </div>

      {serverError && <div className={styles.serverError}>{serverError}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        <div className={styles.grid}>
          {/* ── Left Column: Series Metadata ────────────────────────────── */}
          <div className={styles.card}>
            <h2 className={`${styles.cardTitle} font-zzz`}>Series Details</h2>

            {/* Title */}
            <div className={styles.field}>
              <label className={`${styles.label} font-mono`}>Series Title</label>
              <input
                {...register('title', { onChange: handleTitleChange })}
                className={styles.input}
                placeholder="e.g. Building Production Monorepo"
              />
              {errors.title && <p className={styles.fieldError}>{errors.title.message}</p>}
            </div>

            {/* Slug */}
            <div className={styles.field}>
              <label className={`${styles.label} font-mono`}>Slug</label>
              <input {...register('slug')} className={styles.input} placeholder="building-production-monorepo" />
              {errors.slug && <p className={styles.fieldError}>{errors.slug.message}</p>}
            </div>

            {/* Description */}
            <div className={styles.field}>
              <label className={`${styles.label} font-mono`}>Overview / Description</label>
              <textarea
                {...register('description')}
                className={`${styles.input} ${styles.textarea}`}
                rows={4}
                placeholder="Describe what reader will learn throughout this playlist..."
              />
              {errors.description && <p className={styles.fieldError}>{errors.description.message}</p>}
            </div>

            {/* Category & Status */}
            <div className="grid grid-cols-2 gap-4">
              <div className={styles.field}>
                <label className={`${styles.label} font-mono`}>Category</label>
                <select {...register('category')} className={styles.select}>
                  {(['DEVELOPMENT', 'CREATIVITY'] as PostCategory[]).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className={styles.field}>
                <label className={`${styles.label} font-mono`}>Status</label>
                <select {...register('status')} className={styles.select}>
                  {(['DRAFT', 'ACTIVE', 'ONGOING', 'RESOLVED', 'ARCHIVED', 'CRITICAL'] as PostStatus[]).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Cover Image */}
            <div className={styles.field}>
              <label className={`${styles.label} font-mono`}>Cover Image</label>
              <ImageUpload
                value={watch('coverImage') ?? ''}
                onChange={(url) => setValue('coverImage', url, { shouldValidate: true })}
                onError={(msg) => setUploadError(msg)}
              />
              {uploadError && <p className={styles.fieldError}>{uploadError}</p>}
              {errors.coverImage && <p className={styles.fieldError}>{errors.coverImage.message}</p>}
            </div>

            {/* Featured */}
            <div className={styles.checkboxField}>
              <input
                {...register('featured')}
                type="checkbox"
                id="featured"
                className={styles.checkbox}
              />
              <label htmlFor="featured" className={`${styles.checkboxLabel} font-mono`}>
                Feature this series on homepage
              </label>
            </div>
          </div>

          {/* ── Right Column: Playlist Builder ──────────────────────────── */}
          <div className={styles.card}>
            <div className={styles.cardTitle}>
              <span className="font-zzz flex items-center gap-2">
                <Layers size={18} className="text-[#5C6BC0]" />
                Playlist Chapters ({playlist.length} Parts)
              </span>
              <span className="font-mono text-xs text-warm-silver/40">Sequential Order</span>
            </div>

            {/* Add article to playlist picker */}
            <div className={styles.playlistPicker}>
              <select
                value={selectedArticleId}
                onChange={(e) => setSelectedArticleId(e.target.value)}
                className={`${styles.select} flex-1`}
              >
                <option value="">-- Select an article to add to playlist --</option>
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
                <Plus size={14} /> Add Part
              </button>
            </div>

            {/* List of ordered parts */}
            <div className={styles.playlistList}>
              {playlist.length === 0 ? (
                <div className={styles.emptyPlaylist}>
                  No articles added yet. Pick an article above and click &quot;Add Part&quot; to build the chronological roadmap.
                </div>
              ) : (
                playlist.map((item, index) => (
                  <div key={item.postId} className={styles.playlistItem}>
                    <div className={styles.itemLeft}>
                      <span className={`${styles.orderBadge} font-mono`}>
                        Part {index + 1}
                      </span>
                      <span className={styles.itemTitle} title={item.title}>
                        {item.title}
                      </span>
                    </div>

                    <div className={styles.itemControls}>
                      <button
                        type="button"
                        onClick={() => handleMoveUp(index)}
                        disabled={index === 0}
                        className={styles.controlBtn}
                        title="Move Up"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveDown(index)}
                        disabled={index === playlist.length - 1}
                        className={styles.controlBtn}
                        title="Move Down"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(index)}
                        className={`${styles.controlBtn} ${styles.removeBtn}`}
                        title="Remove from playlist"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Submit */}
            <button type="submit" disabled={isSubmitting} className={styles.submitBtn}>
              {isSubmitting ? (
                <><Loader2 size={16} className={styles.spinner} /> Saving Series…</>
              ) : (
                <><Save size={16} /> {isEdit ? 'Save Series & Playlist' : 'Publish Series'}</>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
