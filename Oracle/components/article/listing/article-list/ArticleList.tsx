"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArticleCard, type ArticleCardProps } from "../../shared/article-card/ArticleCard";
import styles from "./ArticleList.module.css";

interface ArticleListProps {
  articles: ArticleCardProps[];
}

export function ArticleList({ articles }: ArticleListProps) {
  const prefersReduced = useReducedMotion();
  const hasAnimatedInitialRef = useRef(false);

  const shouldStagger = !prefersReduced && !hasAnimatedInitialRef.current;

  return (
    <div className={styles.list}>
      {articles.map((article, index) => {
        if (prefersReduced) {
          return <ArticleCard key={article.slug} {...article} />;
        }

        const delay = shouldStagger ? Math.min(index, 6) * 0.055 : 0;

        return (
          <motion.div
            key={article.slug}
            initial={{ opacity: 0, y: shouldStagger ? 12 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: shouldStagger ? 0.28 : 0.16,
              delay,
              ease: [0.16, 1, 0.3, 1],
            }}
            onAnimationComplete={() => {
              if (index === articles.length - 1) {
                hasAnimatedInitialRef.current = true;
              }
            }}
          >
            <ArticleCard {...article} />
          </motion.div>
        );
      })}
    </div>
  );
}
