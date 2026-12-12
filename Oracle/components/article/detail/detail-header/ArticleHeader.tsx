import Image from 'next/image';
import { Clock, Calendar } from 'lucide-react';
import styles from './ArticleHeader.module.css';

interface ArticleHeaderProps {
  title: string;
  category: string;
  status: string;
  date: string;
  readTime: string;
  coverImage?: string | null;
  tags?: { slug: string; label: string }[];
}

function getCategoryClass(category: string): string {
  switch (category.toUpperCase()) {
    case 'DEVELOPMENT': return styles.categoryDevelopment;
    case 'CREATIVITY':  return styles.categoryDesign;
    default:            return styles.categoryDefault;
  }
}

function getStatusClass(status: string): string {
  switch (status.toUpperCase()) {
    case 'ACTIVE':
    case 'ONGOING':   return styles.statusActive;
    case 'RESOLVED':  return styles.statusResolved;
    case 'CRITICAL':  return styles.statusCritical;
    case 'ARCHIVED':  return styles.statusArchived;
    default:          return styles.statusDraft;
  }
}

export function ArticleHeader({
  title,
  category,
  status,
  date,
  readTime,
  coverImage,
  tags,
}: ArticleHeaderProps) {
  return (
    <header className={styles.header}>
      {/* Cover image hero */}
      {coverImage && (
        <div className={styles.coverWrapper}>
          <Image
            src={coverImage}
            alt={`Cover image for ${title}`}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 1100px"
            className={styles.coverImage}
          />
          <div className={styles.coverOverlay} aria-hidden="true" />
        </div>
      )}

      {/* Konten teks header */}
      <div className={coverImage ? styles.contentWithCover : styles.content}>
        <div className={styles.badgeRow}>
          <span className={`${styles.badge} ${getCategoryClass(category)} font-mono`}>
            {category.charAt(0) + category.slice(1).toLowerCase()}
          </span>
          <span className={`${styles.badge} ${getStatusClass(status)} font-mono`}>
            {status.charAt(0) + status.slice(1).toLowerCase()}
          </span>
        </div>

        <h1 className={`${styles.title} font-zzz`}>{title}</h1>

        <div className={`${styles.meta} font-mono`}>
          <div className={styles.metaItem}>
            <Calendar size={13} aria-hidden="true" />
            <span>{date}</span>
          </div>
          <span className={styles.metaSep} aria-hidden="true" />
          <div className={styles.metaItem}>
            <Clock size={13} aria-hidden="true" />
            <span>{readTime}</span>
          </div>
        </div>

        {tags && tags.length > 0 && (
          <div className={styles.tagRow}>
            {tags.map((tag) => (
              <span key={tag.slug} className={`${styles.tag} font-mono`}>
                {tag.label}
              </span>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
