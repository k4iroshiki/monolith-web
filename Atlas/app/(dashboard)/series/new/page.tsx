import { SeriesForm } from '@/components/series-form/SeriesForm';
import { getPostsAdmin, type PostSummary } from '@/lib/api/posts';

export default async function NewSeriesPage() {
  let articles: PostSummary[] = [];
  try {
    const res = await getPostsAdmin({ limit: 100 });
    articles = res.data ?? [];
  } catch {
    articles = [];
  }

  return <SeriesForm availableArticles={articles} />;
}
