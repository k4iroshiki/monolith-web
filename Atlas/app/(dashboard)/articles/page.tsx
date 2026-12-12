import { ArticleTable } from '../../../components/article-table/ArticleTable';
import { getPostsAdmin } from '../../../lib/api/posts';

interface ArticlesPageProps {
  searchParams: Promise<{
    page?: string;
    search?: string;
    status?: string;
    category?: string;
  }>;
}

export default async function ArticlesPage({ searchParams }: ArticlesPageProps) {
  const params = await searchParams;

  let data;
  try {
    const res = await getPostsAdmin({
      page: params.page ? Number(params.page) : 1,
      limit: 20,
      search: params.search,
      status: params.status as any,
      category: params.category as any,
    });
    data = res;
  } catch {
    data = null;
  }

  return (
    <ArticleTable
      articles={data?.data ?? []}
      meta={data?.meta ?? null}
    />
  );
}
