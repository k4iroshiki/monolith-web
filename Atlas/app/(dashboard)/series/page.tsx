import { PageHeader } from '@/components/page-header/PageHeader';
import { HeaderLink } from '@/components/page-header/HeaderLink';
import { SeriesTable } from '@/components/series-table/SeriesTable';
import { Plus } from 'lucide-react';
import { getSeriesAdmin } from '@/lib/api/series';
import type { PostStatus, PostCategory } from '@/lib/api/posts';

interface SeriesPageProps {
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

export default async function SeriesPage({ searchParams }: SeriesPageProps) {
  const params = await searchParams;

  let data;
  try {
    data = await getSeriesAdmin({
      page: params.page ? Number(params.page) : 1,
      limit: 20,
      search: params.search,
      status: toPostStatus(params.status),
      category: toPostCategory(params.category),
    });
  } catch {
    data = null;
  }

  return (
    <SeriesTable
      series={data?.data ?? []}
      meta={data?.meta ?? null}
      header={
        <PageHeader
          title="Series"
          subtitle={
            data?.meta
              ? `${data.meta.total} series`
              : 'Organize articles into sequential playlists'
          }
          breadcrumb={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Series' }]}
          actions={
            <HeaderLink href="/series/new" aria-label="Create new series">
              <Plus size={14} aria-hidden="true" />
              New series
            </HeaderLink>
          }
        />
      }
    />
  );
}
