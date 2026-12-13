"use client";

import { GridLine } from "@/components/layout/grid/GridLine";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import {
  ArticleCard,
  type ArticleCardProps,
} from "../../shared/article-card/ArticleCard";
import styles from "./RelatedArticles.module.css";

interface RelatedArticlesProps {
  articles: ArticleCardProps[];
}

export function RelatedArticles({ articles }: RelatedArticlesProps) {
  const { t } = useOracleTranslation();

  if (articles.length === 0) return null;

  return (
    <section
      className={styles.section}
      aria-labelledby="related-articles-heading"
    >
      <div className={styles.rail}>
        <div className={styles.headerRow}>
          <h2
            id="related-articles-heading"
            className={`${styles.heading} font-display`}
          >
            {t.articleDetail.relatedHeading}
          </h2>
        </div>

        <GridLine orientation="horizontal" origin="left" delay={0.08} />

        <div className={styles.grid}>
          {articles.slice(0, 3).map((article) => (
            <ArticleCard key={article.slug} {...article} />
          ))}
        </div>

        <GridLine orientation="horizontal" origin="left" delay={0.14} />
      </div>
    </section>
  );
}
