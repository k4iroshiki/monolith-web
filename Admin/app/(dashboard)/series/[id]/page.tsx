import { notFound } from 'next/navigation';
import { SeriesForm } from '@/components/series-form/SeriesForm';
import { getSeriesByIdAdmin } from '@/lib/api/series';
import { getPostsAdmin } from '@/lib/api/posts';

interface EditSeriesPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditSeriesPage({ params }: EditSeriesPageProps) {
  const { id } = await params;

  let series = null;
  let articles = [];

  try {
    const [seriesRes, postsRes] = await Promise.all([
      getSeriesByIdAdmin(id),
      getPostsAdmin({ limit: 100 }),
    ]);
    series = seriesRes.data;
    articles = postsRes.data ?? [];
  } catch {
    notFound();
  }

  if (!series) {
    notFound();
  }

  return <SeriesForm initialData={series} availableArticles={articles} />;
}
