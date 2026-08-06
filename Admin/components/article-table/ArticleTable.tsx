import { Search, Filter, Plus, Edit2, Trash2, ExternalLink, CalendarDays } from 'lucide-react';
import styles from './ArticleTable.module.css';

// Mock data for UI presentation
const mockArticles = [
  {
    id: '1',
    title: 'The Future of Agentic AI in Frontend Development',
    slug: '/blog/agentic-ai-frontend',
    status: 'PUBLISHED',
    createdAt: '2026-08-01T10:00:00Z',
    views: 1240,
  },
  {
    id: '2',
    title: 'Designing Pro Max UIs with Tailwind and CSS Modules',
    slug: '/blog/pro-max-ui-design',
    status: 'DRAFT',
    createdAt: '2026-08-04T14:30:00Z',
    views: 0,
  },
  {
    id: '3',
    title: 'Why We Dropped Reports for a Standalone Blog Workspace',
    slug: '/blog/standalone-blog-architecture',
    status: 'PUBLISHED',
    createdAt: '2026-07-28T09:15:00Z',
    views: 3450,
  },
];

export function ArticleTable() {
  return (
    <div className={styles.container}>
      <div className={styles.headerArea}>
        <div>
          <h1 className={`${styles.title} font-zzz text-white drop-shadow-sm`}>Articles Management</h1>
          <p className={`${styles.subtitle} text-warm-silver/60 font-body`}>Manage, create, and publish your blog articles.</p>
        </div>
        <button className={`${styles.newArticleBtn} font-zzz font-bold`}>
          <Plus size={20} strokeWidth={3} /> New Article
        </button>
      </div>

      <div className={styles.actionRow}>
        <div className={styles.searchBox}>
          <Search size={18} className="text-warm-silver/50" />
          <input type="text" placeholder="Search articles..." className={`${styles.searchInput} text-warm-silver font-body`} />
        </div>
        <button className={`${styles.filterButton} text-warm-silver font-body`}>
          <Filter size={18} /> Status: All
        </button>
        <button className={`${styles.filterButton} text-warm-silver font-body`}>
          <CalendarDays size={18} /> Sort: Newest
        </button>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={`${styles.th} text-warm-silver/60 font-mono`}>Article</th>
              <th className={`${styles.th} text-warm-silver/60 font-mono`}>Status</th>
              <th className={`${styles.th} text-warm-silver/60 font-mono`}>Created At</th>
              <th className={`${styles.th} text-warm-silver/60 font-mono`}>Views</th>
              <th className={`${styles.th} text-warm-silver/60 font-mono text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {mockArticles.map((article) => (
              <tr key={article.id} className={styles.tr}>
                <td className={styles.td}>
                  <div className={`${styles.articleTitle} font-body font-bold text-white`}>{article.title}</div>
                  <div className={`${styles.articleSlug} font-mono text-warm-silver/50`}>{article.slug}</div>
                </td>
                <td className={styles.td}>
                  <span className={`${styles.statusBadge} ${article.status === 'PUBLISHED' ? styles.statusPublished : styles.statusDraft} font-mono`}>
                    {article.status === 'PUBLISHED' ? <ExternalLink size={12} /> : <Edit2 size={12} />}
                    {article.status}
                  </span>
                </td>
                <td className={styles.td}>
                  <div className="font-mono text-sm text-warm-silver">
                    {new Date(article.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                </td>
                <td className={styles.td}>
                  <div className="font-mono text-sm text-warm-silver font-bold">
                    {article.views.toLocaleString()}
                  </div>
                </td>
                <td className={styles.td}>
                  <div className={`${styles.actionGroup} justify-end`}>
                    <button className={`${styles.iconBtn} ${styles.iconBtnEdit}`} title="Edit">
                      <Edit2 size={18} />
                    </button>
                    <button className={`${styles.iconBtn} ${styles.iconBtnDelete}`} title="Delete">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
