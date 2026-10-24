import { notFound } from 'next/navigation';
import { getPostBySlug, getAllPostSlugs } from '@/lib/api/posts';
import { extractHeadings } from '@/lib/extractHeadings';
import { ArticleHeader } from '@/components/article/detail/detail-header/ArticleHeader';
import { Content } from '@/components/article/detail/content/Content';
import { MarkdownContent } from '@/components/article/detail/content/MarkdownContent';
import { TableContent } from '@/components/article/detail/table-content/TableContent';
import { ArticleResource } from '@/components/article/detail/article-resource/ArticleResource';
import { SeriesNavigation } from '@/components/article/detail/series-navigation/SeriesNavigation';
import styles from './page.module.css';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

// Static generation di build time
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

  // Format tanggal
  const formattedDate = new Date(
    post.publishedAt ?? post.createdAt,
  ).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  // Extract headings dari markdown untuk TOC
  const tocItems = extractHeadings(post.content);

  return (
    <div className={styles.page}>
      {/* Header editorial */}
      <ArticleHeader
        title={post.title}
        category={post.category}
        status={post.status}
        date={formattedDate}
        readTime={post.readTime}
        coverImage={post.coverImage}
        tags={post.tags}
      />

      {/* 2-kolom: TOC kiri + konten kanan */}
      <Content
        sidebar={<TableContent items={tocItems} />}
      >
        <MarkdownContent content={post.content} />
      </Content>

      {/* Footer resources */}
      <ArticleResource resources={post.resources} />

      {/* Series navigation (jika artikel bagian dari series) */}
      {post.series && (
        <SeriesNavigation series={post.series} currentSlug={slug} />
      )}
    </div>
  );
}
