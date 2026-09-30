import { notFound } from 'next/navigation';
import { getPostBySlug, getAllPostSlugs } from '@/lib/api/posts';
import { ArticleHeader } from '@/components/article/detail/detail-header/ArticleHeader';
import { Content } from '@/components/article/detail/content/Content';
import { TableContent } from '@/components/article/detail/table-content/TableContent';
import { ArticleResource } from '@/components/article/detail/article-resource/ArticleResource';
import { Newslatter } from '@/components/article/newslatter/Newslatter';
import styles from '../page.module.css';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

// Untuk static generation di build time
export async function generateStaticParams() {
  const slugs = await getAllPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;

  let post;
  try {
    const res = await getPostBySlug(slug);
    post = res.data;
  } catch {
    notFound();
  }

  const formattedDate = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric',
      })
    : new Date(post.createdAt).toLocaleDateString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric',
      });

  return (
    <div className={styles.page}>
      <ArticleHeader
        title={post.title}
        category={post.category.charAt(0) + post.category.slice(1).toLowerCase()}
        status={post.status.charAt(0) + post.status.slice(1).toLowerCase()}
        date={formattedDate}
        readTime={post.readTime}
      />

      <Content
        sidebar={
          <TableContent items={[]} />
        }
      >
        {/* Konten markdown dirender di sini — akan dihubungkan ke react-markdown */}
        <div className="prose">
          {post.content}
        </div>
      </Content>

      <ArticleResource
        references={post.references}
        relatedWork={post.relatedWork}
      />

      <Newslatter />
    </div>
  );
}
