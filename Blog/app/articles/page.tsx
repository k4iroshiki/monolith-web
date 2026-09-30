import { ListingHeader, ListingCategory } from '@/components/article/listing/header/Header';
import { ArticleHighlight } from '@/components/article/listing/article-highlight/ArticleHighlight';
import { ArticleList } from '@/components/article/listing/article-list/ArticleList';
import { EmptyStateWrapper } from '@/components/article/listing/empty-state/EmptyStateWrapper';
import { getPosts, getTags } from '@/lib/api/posts';
import type { PostCategory } from '@/types/post';
import styles from './page.module.css';

interface ArticlesPageProps {
  searchParams: Promise<{
    category?: string;
    tags?: string;
    search?: string;
    page?: string;
  }>;
}

// Map category dari URL param (lowercase) ke enum Server (uppercase)
function toPostCategory(value?: string): PostCategory | undefined {
  if (!value) return undefined;
  const upper = value.toUpperCase();
  if (upper === 'DEVELOPMENT' || upper === 'CREATIVITY') return upper;
  return undefined;
}

export default async function ArticlesPage({ searchParams }: ArticlesPageProps) {
  const params = await searchParams;

  const category = toPostCategory(params.category);
  const tagSlugs = params.tags ? params.tags.split(',') : undefined;
  const search = params.search;
  const page = params.page ? Number(params.page) : 1;

  const [postsRes, tagsRes] = await Promise.all([
    getPosts({
      category,
      tags: tagSlugs,
      search,
      page,
      limit: 12,
    }),
    getTags(),
  ]);

  const articles = postsRes.data ?? [];
  const tags = tagsRes.data ?? [];
  const totalCount = postsRes.meta?.total ?? 0;

  // Article pertama jadi highlight, sisanya masuk list
  const [highlight, ...rest] = articles;

  // Map category ke format lowercase yang dipakai komponen UI
  const uiCategory = params.category?.toLowerCase() as ListingCategory | undefined;

  return (
    <div className={styles.page}>
      <ListingHeader
        category={uiCategory}
        totalCount={totalCount}
      />

      <div className={styles.layout}>
        <div className={styles.main}>
          {articles.length === 0 ? (
            <EmptyStateWrapper />
          ) : (
            <>
              {highlight && (
                <ArticleHighlight
                  slug={highlight.slug}
                  title={highlight.title}
                  excerpt={highlight.excerpt}
                  category={highlight.category.toLowerCase() as 'development' | 'creativity'}
                  status={highlight.status.toLowerCase() as any}
                  date={highlight.publishedAt
                    ? new Date(highlight.publishedAt).toLocaleDateString('en-GB', {
                        day: '2-digit', month: 'short', year: 'numeric',
                      })
                    : new Date(highlight.createdAt).toLocaleDateString('en-GB', {
                        day: '2-digit', month: 'short', year: 'numeric',
                      })}
                  readTime={highlight.readTime}
                  tags={highlight.tags.map((t) => t.slug)}
                  imageUrl={highlight.coverImage ?? undefined}
                />
              )}

              <ArticleList
                articles={rest.map((a) => ({
                  slug: a.slug,
                  title: a.title,
                  excerpt: a.excerpt,
                  category: a.category.toLowerCase() as 'development' | 'creativity',
                  status: a.status.toLowerCase() as any,
                  date: a.publishedAt
                    ? new Date(a.publishedAt).toLocaleDateString('en-GB', {
                        day: '2-digit', month: 'short', year: 'numeric',
                      })
                    : new Date(a.createdAt).toLocaleDateString('en-GB', {
                        day: '2-digit', month: 'short', year: 'numeric',
                      }),
                  readTime: a.readTime,
                  tags: a.tags.map((t) => t.slug),
                  featured: a.featured,
                }))}
              />
            </>
          )}
        </div>

        {/* Filter sidebar — tags tersedia untuk komponen filter */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarPlaceholder}>
            {/* TagFilter & CategoryFilter akan dihubungkan di sini
                menggunakan tag data: {tags.length} tags tersedia */}
            Filters coming soon — {tags.length} tags available
          </div>
        </aside>
      </div>
    </div>
  );
}
