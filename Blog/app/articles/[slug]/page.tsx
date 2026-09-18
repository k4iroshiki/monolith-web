import { notFound } from 'next/navigation';
import styles from '../page.module.css';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

// mock sementara karena endpoint NestJS untuk Post belum dibuat
const MOCK_ARTICLES_DB = [
  {
    slug: 'debugging-webgl-grid-distortion',
    title: 'Debugging the GridDistortion Component',
    content: 'Ini adalah isi konten artikel tentang WebGL Grid Distortion. Nanti akan diganti dengan fetch dari API NestJS.',
  }
];

async function getArticle(slug: string) {
  const article = MOCK_ARTICLES_DB.find((a) => a.slug === slug);
  if (!article) return null;
  return article;
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) notFound();

  return (
    <main className={styles.page}>
      {/* article-header — placeholder */}
      <div className={styles.headerPlaceholder}>
        <h1 className="font-zzz">{article.title}</h1>
      </div>

      <div className={styles.layout}>
        {/* table-of-contents — placeholder, nanti sticky kiri */}
        <aside className={styles.tocPlaceholder}>TOC</aside>

        {/* content — placeholder, render dari article.content */}
        <article className={styles.content}>
          {article.content}
        </article>

        {/* comment-rail — placeholder, fixed kanan */}
        <div className={styles.commentRailPlaceholder}>💬</div>
      </div>

      {/* article-resources — placeholder */}
      {/* newsletter — placeholder */}
    </main>
  );
}