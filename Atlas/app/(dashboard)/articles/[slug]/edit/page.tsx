import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/page-header/PageHeader';
import { PostForm } from '@/components/post-form/PostForm';
import { getPostBySlugAdmin } from '@/lib/api/posts';
import styles from './page.module.css';

interface EditArticlePageProps {
  params: Promise<{ slug: string }>;
}

export default async function EditArticlePage({ params }: EditArticlePageProps) {
  const { slug } = await params;

  let post;
  try {
    const res = await getPostBySlugAdmin(slug);
    post = res.data;
  } catch {
    notFound();
  }

  return (
    <div className={styles.page}>
      <PageHeader
        title={post ? post.title : 'Edit article'}
        subtitle={post ? `/${post.slug}` : undefined}
        breadcrumb={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Articles', href: '/articles' },
          { label: 'Edit' },
        ]}
      />
      <PostForm
        initialData={post}
        availableLanguages={post.availableLanguages ?? []}
      />
    </div>
  );
}
