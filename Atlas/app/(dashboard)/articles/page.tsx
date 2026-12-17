import { PageHeader } from '@/components/page-header/PageHeader';
import { HeaderLink } from '@/components/page-header/HeaderLink';
import { ArticleTable } from '@/components/article-table/ArticleTable';
import { Plus } from 'lucide-react';
import { getPostsAdmin, type PostStatus, type PostCategory } from '@/lib/api/posts';

interface ArticlesPageProps {
  searchParams: Promise<{
    page?: string;
    search?: string;
    status?: string;
    category?: string;
  }>;
}

const POST_STATUSES: PostStatus[] = ['DRAFT', 'ACTIVE', 'ONGOING', 'RESOLVED', 'ARCHIVED', 'CRITICAL'];
const POST_CATEGORIES: PostCategory[] = ['DEVELOPMENT', 'CREATIVITY'];

function toPostStatus(v?: string): PostStatus | undefined {
  return POST_STATUSES.includes(v as PostStatus) ? (v as PostStatus) : undefined;
}
function toPostCategory(v?: string): PostCategory | undefined {
  return POST_CATEGORIES.includes(v as PostCategory) ? (v as PostCategory) : undefined;
}

export default async function ArticlesPage({ searchParams }: ArticlesPageProps) {
  const params = await searchParams;

  let data;
  try {
    const res = await getPostsAdmin({
      page: params.page ? Number(params.page) : 1,
      limit: 20,
      search: params.search,
      status: toPostStatus(params.status),
      category: toPostCategory(params.category),
    });
    data = res;
  } catch {
    data = null;
  }

  return (
    <ArticleTable
      articles={data?.data ?? []}
      meta={data?.meta ?? null}
      header={
        <PageHeader
          title="Articles"
          subtitle={
            data?.meta
              ? `${data.meta.total} article${data.meta.total !== 1 ? 's' : ''}`
              : 'Blog article management'
          }
          breadcrumb={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Articles' }]}
          actions={
            <HeaderLink href="/articles/new" aria-label="Create new article">
              <Plus size={14} aria-hidden="true" />
              New article
            </HeaderLink>
          }
        />
      }
    />
  );
}
