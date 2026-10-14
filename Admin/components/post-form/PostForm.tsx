'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Save, Loader2, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { apiFetchBrowser } from '../../lib/api/client-browser';
import type { PostDetail, PostCategory, PostStatus } from '../../lib/api/posts';
import { ImageUpload } from './ImageUpload';

async function createPost(dto: object) {
  return apiFetchBrowser('/posts', { method: 'POST', body: JSON.stringify(dto) });
}

async function updatePost(slug: string, dto: object) {
  return apiFetchBrowser(`/posts/admin/${slug}`, { method: 'PATCH', body: JSON.stringify(dto) });
}
import styles from './PostForm.module.css';

// ── Schema ─────────────────────────────────────────────────────────────────────

const postSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  slug: z.string()
    .min(3)
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers, and hyphens only'),
  excerpt: z.string().min(10, 'Excerpt must be at least 10 characters').max(300),
  content: z.string().min(50, 'Content must be at least 50 characters'),
  coverImage: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  category: z.enum(['DEVELOPMENT', 'CREATIVITY'] as const),
  status: z.enum(['DRAFT', 'ACTIVE', 'ONGOING', 'RESOLVED', 'ARCHIVED', 'CRITICAL'] as const),
  featured: z.boolean(),
  tagSlugs: z.string().optional(), // comma-separated, e.g. "nextjs,monorepo"
});

type PostFormValues = z.infer<typeof postSchema>;

// ── Props ──────────────────────────────────────────────────────────────────────

interface PostFormProps {
  /** Bila ada initialData, form berjalan dalam mode edit */
  initialData?: PostDetail;
}

// ── Component ──────────────────────────────────────────────────────────────────

export function PostForm({ initialData }: PostFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData);
  const [serverError, setServerError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string>('');
  const [showPreview, setShowPreview] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: initialData?.title ?? '',
      slug: initialData?.slug ?? '',
      excerpt: initialData?.excerpt ?? '',
      content: initialData?.content ?? '',
      coverImage: initialData?.coverImage ?? '',
      category: initialData?.category ?? 'DEVELOPMENT',
      status: initialData?.status ?? 'DRAFT',
      featured: initialData?.featured ?? false,
      tagSlugs: initialData?.tags.map((t) => t.slug).join(', ') ?? '',
    },
  });

  // Auto-generate slug dari title (hanya saat create)
  function handleTitleChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!isEdit) {
      const slug = e.target.value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
      setValue('slug', slug, { shouldValidate: false });
    }
  }

  async function onSubmit(values: PostFormValues) {
    setServerError(null);
    const tagSlugs = values.tagSlugs
      ? values.tagSlugs.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    try {
      if (isEdit && initialData) {
        await updatePost(initialData.slug, { ...values, tagSlugs });
      } else {
        await createPost({ ...values, tagSlugs });
      }
      router.push('/articles');
      router.refresh();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Something went wrong');
    }
  }

  const contentValue = watch('content');

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <button
          type="button"
          onClick={() => router.back()}
          className={styles.backBtn}
        >
          <ArrowLeft size={16} /> Back
        </button>
        <h1 className={`${styles.title} font-zzz text-white`}>
          {isEdit ? 'Edit Article' : 'New Article'}
        </h1>
      </div>

      {serverError && (
        <div className={styles.serverError}>
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        <div className={styles.grid}>

          {/* Left col — main content */}
          <div className={styles.mainCol}>

            {/* Title */}
            <div className={styles.field}>
              <label className={`${styles.label} font-mono`}>Title</label>
              <input
                {...register('title', { onChange: handleTitleChange })}
                className={styles.input}
                placeholder="Article title..."
              />
              {errors.title && <p className={styles.fieldError}>{errors.title.message}</p>}
            </div>

            {/* Slug */}
            <div className={styles.field}>
              <label className={`${styles.label} font-mono`}>Slug</label>
              <input
                {...register('slug')}
                className={styles.input}
                placeholder="article-slug"
              />
              {errors.slug && <p className={styles.fieldError}>{errors.slug.message}</p>}
            </div>

            {/* Excerpt */}
            <div className={styles.field}>
              <label className={`${styles.label} font-mono`}>Excerpt</label>
              <textarea
                {...register('excerpt')}
                className={`${styles.input} ${styles.textarea}`}
                rows={3}
                placeholder="Short description shown on article cards..."
              />
              {errors.excerpt && <p className={styles.fieldError}>{errors.excerpt.message}</p>}
            </div>

            {/* Content */}
            <div className={styles.field}>
              <div className={styles.labelRow}>
                <label className={`${styles.label} font-mono`}>Content (Markdown)</label>
                <button
                  type="button"
                  className={styles.previewToggle}
                  onClick={() => setShowPreview((v) => !v)}
                >
                  {showPreview ? <EyeOff size={14} /> : <Eye size={14} />}
                  <span className="font-mono text-xs">{showPreview ? 'Hide Preview' : 'Preview'}</span>
                </button>
              </div>
              {showPreview ? (
                <div className={`${styles.preview} font-body`}>
                  <pre className={styles.previewContent}>{contentValue}</pre>
                </div>
              ) : (
                <textarea
                  {...register('content')}
                  className={`${styles.input} ${styles.contentArea}`}
                  rows={20}
                  placeholder="Write your article in Markdown..."
                />
              )}
              {errors.content && <p className={styles.fieldError}>{errors.content.message}</p>}
            </div>

          </div>

          {/* Right col — metadata */}
          <div className={styles.sideCol}>

            {/* Status */}
            <div className={styles.field}>
              <label className={`${styles.label} font-mono`}>Status</label>
              <select {...register('status')} className={styles.select}>
                {(['DRAFT', 'ACTIVE', 'ONGOING', 'RESOLVED', 'ARCHIVED', 'CRITICAL'] as PostStatus[]).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div className={styles.field}>
              <label className={`${styles.label} font-mono`}>Category</label>
              <select {...register('category')} className={styles.select}>
                {(['DEVELOPMENT', 'CREATIVITY'] as PostCategory[]).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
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

            {/* Tags */}
            <div className={styles.field}>
              <label className={`${styles.label} font-mono`}>Tags</label>
              <input
                {...register('tagSlugs')}
                className={styles.input}
                placeholder="nextjs, monorepo, typescript"
              />
              <p className={styles.fieldHint}>Comma-separated tag slugs</p>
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
                Featured article
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={styles.submitBtn}
            >
              {isSubmitting ? (
                <><Loader2 size={16} className={styles.spinner} /> Saving…</>
              ) : (
                <><Save size={16} /> {isEdit ? 'Save Changes' : 'Publish Article'}</>
              )}
            </button>

          </div>
        </div>
      </form>
    </div>
  );
}
