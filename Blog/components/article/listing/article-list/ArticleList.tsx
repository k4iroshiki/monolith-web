import { ArticleCard, ArticleCardProps } from '../../shared/article-card/ArticleCard';
import styles from './ArticleList.module.css';

interface ArticleListProps {
  articles: ArticleCardProps[];
}

export function ArticleList({ articles }: ArticleListProps) {
  return (
    <div className={styles.grid}>
      {articles.map((article) => (
        <ArticleCard key={article.slug} {...article} />
      ))}
    </div>
  );
}
