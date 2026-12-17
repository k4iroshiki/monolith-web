import { PageHeader } from '@/components/page-header/PageHeader';
import { PostForm } from '@/components/post-form/PostForm';
import styles from './page.module.css';

export default function NewArticlePage() {
  return (
    <div className={styles.page}>
      <PageHeader
        title="New article"
        breadcrumb={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Articles', href: '/articles' },
          { label: 'New article' },
        ]}
      />
      <PostForm />
    </div>
  );
}
