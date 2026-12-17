import { PageHeader } from '@/components/page-header/PageHeader';
import { SeriesForm } from '@/components/series-form/SeriesForm';
import { getPostsAdmin, type PostSummary } from '@/lib/api/posts';
import styles from './page.module.css';

export default async function NewSeriesPage() {
  let articles: PostSummary[] = [];
  try {
    const res = await getPostsAdmin({ limit: 100 });
    articles = res.data ?? [];
  } catch {
    articles = [];
  }

  return (
    <div className={styles.page}>
      <PageHeader
        title="New series"
        breadcrumb={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Series', href: '/series' },
          { label: 'New series' },
        ]}
      />
      <SeriesForm availableArticles={articles} />
    </div>
  );
}
