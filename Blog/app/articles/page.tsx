import { ArticleCard } from '@/components/article/shared/article-card/ArticleCard';
import { ListingHeader, ListingCategory } from '@/components/article/listing/header/Header';
import { ArticleHighlight } from '@/components/article/listing/article-highlight/ArticleHighlight';
import { ArticleList } from '@/components/article/listing/article-list/ArticleList';
import styles from './page.module.css';

// mock sementara — nanti diganti fetch dari CMS/DB
const MOCK_ARTICLES = [
  {
    slug: 'debugging-webgl-grid-distortion',
    title: 'Debugging the GridDistortion Component',
    excerpt: 'A WebGL shader that looked fine in isolation started tanking frame rate once mounted inside the About section...',
    category: 'development' as const,
    status: 'resolved' as const,
    date: '18 Sep 2026',
    readTime: '6 min read',
    tags: ['webgl', 'performance'],
  },
  {
    slug: 'designing-the-new-portfolio',
    title: 'Designing the New Portfolio',
    excerpt: 'How I approached the redesign of my portfolio with a focus on dark mode and subtle animations.',
    category: 'creativity' as const,
    status: 'active' as const,
    date: '10 Sep 2026',
    readTime: '4 min read',
    tags: ['design', 'ui'],
  }
];

interface ArticlesPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function ArticlesPage({ searchParams }: ArticlesPageProps) {
  const { category } = await searchParams;

  const filteredArticles = category
    ? MOCK_ARTICLES.filter((a) => a.category === category)
    : MOCK_ARTICLES;

  const [highlight, ...rest] = filteredArticles;

  return (
    <main className={styles.page}>
      <ListingHeader 
        category={category as ListingCategory} 
        totalCount={filteredArticles.length} 
      />

      <div className={styles.layout}>
        <div className={styles.main}>
          {highlight && (
            <ArticleHighlight {...highlight} />
          )}

          <ArticleList articles={rest} />

          {/* pagination — placeholder */}
        </div>

        {/* article-filter sidebar — placeholder */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarPlaceholder}>
            Filters (Search, Category) integration needs a Client Component wrap to push router params.
          </div>
        </aside>
      </div>
    </main>
  );
}