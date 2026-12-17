import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/page-header/PageHeader';
import { SeriesForm } from '@/components/series-form/SeriesForm';
import { getSeriesByIdAdmin } from '@/lib/api/series';
import { getPostsAdmin } from '@/lib/api/posts';
import styles from './page.module.css';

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

  return (
    <div className={styles.page}>
      <PageHeader
        title={series.title}
        subtitle={`/${series.slug}`}
        breadcrumb={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Series', href: '/series' },
          { label: 'Edit' },
        ]}
      />
      <SeriesForm initialData={series} availableArticles={articles} />
    </div>
  );
}
