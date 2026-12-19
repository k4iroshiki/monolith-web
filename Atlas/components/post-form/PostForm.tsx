'use client';

import { useRouter } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Save, Loader2, ArrowLeft, Eye, EyeOff, Plus, Trash2, GitBranch } from 'lucide-react';
import { apiFetchBrowser } from '../../lib/api/client-browser';
import { BentoSurface } from '@/components/bento-effect/BentoSurface';
import type {
  PostDetail,
  PostCategory,
  PostStatus,
  ResourceType,
  ContentLanguage,
  AvailableLanguage,
} from '../../lib/api/posts';
import { ImageUpload } from './ImageUpload';
import styles from './PostForm.module.css';

// ── Helpers ────────────────────────────────────────────────────────────────────

async function createPost(dto: object) {
  return apiFetchBrowser('/posts', { method: 'POST', body: JSON.stringify(dto) });
}

async function updatePost(slug: string, dto: object) {
  return apiFetchBrowser(`/posts/admin/${slug}`, { method: 'PATCH', body: JSON.stringify(dto) });
}

async function forkPost(slug: string, targetLanguage: ContentLanguage) {
  return apiFetchBrowser<{ data: { slug: string } }>(`/posts/admin/${slug}/fork`, {
    method: 'POST',
    body: JSON.stringify({ targetLanguage }),
  });
}

// ── Constants ──────────────────────────────────────────────────────────────────

const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  LIVE_DEMO:     'Live Demo',
  SOURCE_CODE:   'Source Code',
  ASSETS:        'Assets (Drive)',
  DOCUMENTATION: 'Documentation',
  DESIGN:        'Figma / Design',
  OTHER:         'Other',
};

const RESOURCE_TYPES = Object.keys(RESOURCE_TYPE_LABELS) as ResourceType[];
const MAX_RESOURCES = 5;

const STATUS_DOT: Record<PostStatus, string> = {
  ACTIVE:   styles.versionDotPublished,
  ONGOING:  styles.versionDotPublished,
  RESOLVED: styles.versionDotDraft,
  DRAFT:    styles.versionDotDraft,
  ARCHIVED: styles.versionDotDraft,
  CRITICAL: styles.versionDotDraft,
};

// ── Schema ─────────────────────────────────────────────────────────────────────

const resourceSchema = z.object({
  type: z.enum(['LIVE_DEMO', 'SOURCE_CODE', 'ASSETS', 'DOCUMENTATION', 'DESIGN', 'OTHER'] as const),
  url: z.string().url('Must be a valid URL'),
  description: z.string().max(200).optional().or(z.literal('')),
});

const postSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  slug: z.string()
    .min(3).max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers, and hyphens only'),
  excerpt: z.string().min(10, 'Excerpt must be at least 10 characters').max(300),
  content: z.string().min(50, 'Content must be at least 50 characters'),
  coverImage: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  category: z.enum(['DEVELOPMENT', 'CREATIVITY'] as const),
  status: z.enum(['DRAFT', 'ACTIVE', 'ONGOING', 'RESOLVED', 'ARCHIVED', 'CRITICAL'] as const),
  featured: z.boolean(),
  language: z.enum(['ID', 'EN'] as const),
  translationGroupId: z.string().optional().or(z.literal('')),
  tagSlugs: z.string().optional(),
  resources: z.array(resourceSchema).max(MAX_RESOURCES).optional(),
});

// ── Types ──────────────────────────────────────────────────────────────────────

interface PostFormValues {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  category: PostCategory;
  status: PostStatus;
  featured: boolean;
  language: ContentLanguage;
  translationGroupId?: string;
  tagSlugs?: string;
  resources?: {
    type: ResourceType;
    url: string;
    description?: string;
  }[];
}

interface PostFormProps {
  initialData?: PostDetail;
  availableLanguages?: AvailableLanguage[];
}

// ── Version tabs ───────────────────────────────────────────────────────────────

function VersionTabs({
  currentLanguage,
  availableLanguages,
}: {
  currentLanguage: ContentLanguage;
  availableLanguages: AvailableLanguage[];
}) {
  if (availableLanguages.length <= 1) return null;

  return (
    <div className={styles.versionTabs} role="tablist" aria-label="Language versions">
      {availableLanguages.map((v) => {
        const isActive = v.language === currentLanguage;
        return isActive ? (
          <span
            key={v.language}
            role="tab"
            aria-selected="true"
            className={`${styles.versionTab} ${styles.versionTabActive}`}
          >
            <span className={`${styles.versionDot} ${STATUS_DOT[v.status] ?? styles.versionDotDraft}`} aria-hidden="true" />
            {v.language}
          </span>
        ) : (
          <a
            key={v.language}
            href={`/articles/${v.slug}/edit`}
            role="tab"
            aria-selected="false"
            className={styles.versionTab}
          >
            <span className={`${styles.versionDot} ${STATUS_DOT[v.status] ?? styles.versionDotDraft}`} aria-hidden="true" />
            {v.language}
          </a>
        );
      })}
    </div>
  );
}

// ── Component ──────────────────────────────────────────────────────────────────

export function PostForm({ initialData, availableLanguages = [] }: PostFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData);
  const [serverError, setServerError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string>('');
  const [showPreview, setShowPreview] = useState(false);
  const [forking, setForking] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postSchema) as ReturnType<typeof zodResolver>,
    defaultValues: {
      title:              initialData?.title ?? '',
      slug:               initialData?.slug ?? '',
      excerpt:            initialData?.excerpt ?? '',
      content:            initialData?.content ?? '',
      coverImage:         initialData?.coverImage ?? '',
      category:           initialData?.category ?? 'DEVELOPMENT',
      status:             initialData?.status ?? 'DRAFT',
      featured:           initialData?.featured ?? false,
      language:           initialData?.language ?? 'ID',
      translationGroupId: initialData?.translationGroupId ?? '',
      tagSlugs:           initialData?.tags.map((t) => t.slug).join(', ') ?? '',
      resources:          initialData?.resources?.map((r) => ({
        type:        r.type,
        url:         r.url,
        description: r.description ?? '',
      })) ?? [],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'resources' });

  // Auto-generate slug dari title (hanya saat create)
  function handleTitleChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!isEdit) {
      const slug = e.target.value
        .toLowerCase().trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
      setValue('slug', slug, { shouldValidate: false });
    }
  }

  function addResource() {
    if (fields.length >= MAX_RESOURCES) return;
    append({ type: 'LIVE_DEMO', url: '', description: '' });
  }

  async function onSubmit(values: PostFormValues) {
    setServerError(null);
    const tagSlugs = values.tagSlugs
      ? values.tagSlugs.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const resources = (values.resources ?? []).map((r) => ({
      type: r.type,
      url: r.url,
      ...(r.description ? { description: r.description } : {}),
    }));
    const translationGroupId = values.translationGroupId?.trim() || undefined;

    try {
      if (isEdit && initialData) {
        await updatePost(initialData.slug, { ...values, tagSlugs, resources, translationGroupId });
      } else {
        await createPost({ ...values, tagSlugs, resources, translationGroupId });
      }
      router.push('/articles');
      router.refresh();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Something went wrong');
    }
  }

  async function handleFork() {
    if (!initialData) return;
    setForking(true);
    setServerError(null);

    const currentLang = initialData.language;
    const targetLang: ContentLanguage = currentLang === 'ID' ? 'EN' : 'ID';

    try {
      const res = await forkPost(initialData.slug, targetLang);
      router.push(`/articles/${res.data.slug}/edit`);
      router.refresh();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Fork failed');
      setForking(false);
    }
  }

  const contentValue = watch('content');
  const resourcesValue = watch('resources') ?? [];
  const currentLanguage = watch('language');

  // Bahasa yang belum ada (untuk label tombol fork)
  const missingLanguage: ContentLanguage | null = isEdit
    ? (['ID', 'EN'] as ContentLanguage[]).find(
        (lang) => !availableLanguages.some((a) => a.language === lang)
      ) ?? null
    : null;

  return (
    <div className={styles.container}>
      {/* Header */}
      <BentoSurface as="header" variant="card" spotlightSize={420} className={styles.header}>
        <button type="button" onClick={() => router.back()} className={styles.backBtn}>
          <ArrowLeft size={14} aria-hidden="true" /> Back
        </button>
        <h1 className={styles.title}>
          {isEdit ? 'Edit Article' : 'New Article'}
        </h1>
      </BentoSurface>

      {/* Version tabs — hanya di mode edit, hanya jika >1 versi */}
      {isEdit && availableLanguages.length > 1 && (
        <VersionTabs
          currentLanguage={currentLanguage}
          availableLanguages={availableLanguages}
        />
      )}

      {serverError && (
        <div className={styles.serverError} role="alert">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        <div className={styles.grid}>

          {/* ── Main column ──────────────────────────────────────────────── */}
          <BentoSurface as="div" variant="card" spotlightSize={460} className={styles.mainCol}>

            {/* Title + Slug */}
            <div className={styles.section}>
              <div className={styles.field}>
                <label htmlFor="pf-title" className={styles.label}>Title</label>
                <input
                  id="pf-title"
                  {...register('title', { onChange: handleTitleChange })}
                  className={styles.input}
                  placeholder="Article title…"
                />
                {errors.title && <p className={styles.fieldError}>{errors.title.message}</p>}
              </div>
              <div className={styles.field}>
                <label htmlFor="pf-slug" className={styles.label}>Slug</label>
                <input
                  id="pf-slug"
                  {...register('slug')}
                  className={styles.input}
                  placeholder="article-slug"
                />
                {errors.slug && <p className={styles.fieldError}>{errors.slug.message}</p>}
              </div>
            </div>

            {/* Excerpt */}
            <div className={styles.section}>
              <div className={styles.field}>
                <label htmlFor="pf-excerpt" className={styles.label}>Excerpt</label>
                <textarea
                  id="pf-excerpt"
                  {...register('excerpt')}
                  className={`${styles.input} ${styles.textarea}`}
                  rows={3}
                  placeholder="Short description shown on article cards…"
                />
                {errors.excerpt && <p className={styles.fieldError}>{errors.excerpt.message}</p>}
              </div>
            </div>

            {/* Content */}
            <div className={styles.section}>
              <div className={styles.field}>
                <div className={styles.labelRow}>
                  <label htmlFor="pf-content" className={styles.label}>Content (Markdown)</label>
                  <button
                    type="button"
                    className={styles.previewToggle}
                    onClick={() => setShowPreview((v) => !v)}
                    aria-pressed={showPreview}
                  >
                    {showPreview ? <EyeOff size={12} aria-hidden="true" /> : <Eye size={12} aria-hidden="true" />}
                    {showPreview ? 'Hide preview' : 'Preview'}
                  </button>
                </div>
                {showPreview ? (
                  <div className={styles.preview} aria-label="Markdown preview">
                    <pre className={styles.previewContent}>{contentValue}</pre>
                  </div>
                ) : (
                  <textarea
                    id="pf-content"
                    {...register('content')}
                    className={`${styles.input} ${styles.contentArea}`}
                    rows={20}
                    placeholder="Write your article in Markdown…"
                  />
                )}
                {errors.content && <p className={styles.fieldError}>{errors.content.message}</p>}
              </div>
            </div>

            {/* Resources */}
            <div className={styles.section}>
              <div className={styles.field}>
                <div className={styles.labelRow}>
                  <label className={styles.label}>
                    Resources
                    <span className={styles.labelMeta}> {resourcesValue.length}/{MAX_RESOURCES}</span>
                  </label>
                  {fields.length < MAX_RESOURCES && (
                    <button type="button" onClick={addResource} className={styles.addResourceBtn}>
                      <Plus size={12} aria-hidden="true" /> Add Resource
                    </button>
                  )}
                </div>

                {fields.length === 0 ? (
                  <div className={styles.resourcesEmpty}>
                    <p>No resources yet. Add links like live demo, source code, or docs.</p>
                  </div>
                ) : (
                  <div className={styles.resourcesList}>
                    {fields.map((field, index) => (
                      <div key={field.id} className={styles.resourceItem}>
                        <div className={styles.resourceTopRow}>
                          <select
                            {...register(`resources.${index}.type`)}
                            className={`${styles.select} ${styles.resourceTypeSelect}`}
                            aria-label="Resource type"
                          >
                            {RESOURCE_TYPES.map((type) => (
                              <option key={type} value={type}>{RESOURCE_TYPE_LABELS[type]}</option>
                            ))}
                          </select>
                          <input
                            {...register(`resources.${index}.url`)}
                            className={`${styles.input} ${styles.resourceUrlInput}`}
                            placeholder="https://…"
                            type="url"
                            aria-label="Resource URL"
                          />
                          <button
                            type="button"
                            onClick={() => remove(index)}
                            className={styles.removeResourceBtn}
                            aria-label="Remove resource"
                          >
                            <Trash2 size={13} aria-hidden="true" />
                          </button>
                        </div>
                        <input
                          {...register(`resources.${index}.description`)}
                          className={`${styles.input} ${styles.resourceDescInput}`}
                          placeholder="Short description (optional)"
                          aria-label="Resource description"
                        />
                        {errors.resources?.[index]?.url && (
                          <p className={styles.fieldError}>{errors.resources[index].url?.message}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

          </BentoSurface>

          {/* ── Side column (metadata) ────────────────────────────────────── */}
          <BentoSurface as="div" variant="card" spotlightSize={360} className={styles.sideCol}>

            {/* Status + Category + Language */}
            <div className={styles.section}>
              <div className={styles.field}>
                <label htmlFor="pf-status" className={styles.label}>Status</label>
                <select id="pf-status" {...register('status')} className={styles.select}>
                  {(['DRAFT', 'ACTIVE', 'ONGOING', 'RESOLVED', 'ARCHIVED', 'CRITICAL'] as PostStatus[]).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor="pf-category" className={styles.label}>Category</label>
                <select id="pf-category" {...register('category')} className={styles.select}>
                  {(['DEVELOPMENT', 'CREATIVITY'] as PostCategory[]).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor="pf-language" className={styles.label}>Language</label>
                <select id="pf-language" {...register('language')} className={styles.select}>
                  <option value="ID">Indonesia</option>
                  <option value="EN">English</option>
                </select>
                <p className={styles.fieldHint}>Content language. Cannot be changed after publish.</p>
              </div>
            </div>

            {/* Translation Group ID */}
            <div className={styles.section}>
              <div className={styles.field}>
                <label htmlFor="pf-tgid" className={styles.label}>Translation Group ID</label>
                <input
                  id="pf-tgid"
                  {...register('translationGroupId')}
                  className={styles.input}
                  placeholder="Leave blank to start a new group"
                  readOnly={isEdit}
                  disabled={isEdit}
                />
                <p className={styles.fieldHint}>
                  {isEdit
                    ? 'Read-only. Create a new version via the fork button below.'
                    : 'Paste an existing group ID to link this as a translation.'}
                </p>
                {errors.translationGroupId && (
                  <p className={styles.fieldError}>{errors.translationGroupId.message}</p>
                )}
              </div>
            </div>

            {/* Cover Image */}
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

            {/* Tags */}
            <div className={styles.section}>
              <div className={styles.field}>
                <label htmlFor="pf-tags" className={styles.label}>Tags</label>
                <input
                  id="pf-tags"
                  {...register('tagSlugs')}
                  className={styles.input}
                  placeholder="nextjs, monorepo, typescript"
                />
                <p className={styles.fieldHint}>Comma-separated tag slugs</p>
              </div>
            </div>

            {/* Featured checkbox */}
            <div className={styles.section}>
              <div className={styles.checkboxField}>
                <input
                  {...register('featured')}
                  type="checkbox"
                  id="pf-featured"
                  className={styles.checkbox}
                />
                <label htmlFor="pf-featured" className={styles.checkboxLabel}>
                  Featured article
                </label>
              </div>
            </div>

            {/* Actions */}
            <div className={styles.section}>
              <button
                type="submit"
                disabled={isSubmitting}
                className={styles.submitBtn}
              >
                {isSubmitting ? (
                  <><Loader2 size={14} className={styles.spinner} aria-hidden="true" /> Saving…</>
                ) : (
                  <><Save size={14} aria-hidden="true" /> {isEdit ? 'Save Changes' : 'Create Article'}</>
                )}
              </button>

              {/* Fork button — hanya di mode edit, hanya jika ada bahasa yang belum ada */}
              {isEdit && missingLanguage && (
                <button
                  type="button"
                  disabled={forking}
                  onClick={handleFork}
                  className={styles.forkBtn}
                  title={`Create ${missingLanguage} version`}
                >
                  {forking ? (
                    <><Loader2 size={13} className={styles.spinner} aria-hidden="true" /> Creating…</>
                  ) : (
                    <><GitBranch size={13} aria-hidden="true" /> Create {missingLanguage} version</>
                  )}
                </button>
              )}
            </div>

          </BentoSurface>
        </div>
      </form>
    </div>
  );
}
