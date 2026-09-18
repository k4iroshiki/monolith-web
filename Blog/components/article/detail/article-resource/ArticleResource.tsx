import { ExternalLink, ArrowRight } from 'lucide-react';
import styles from './ArticleResource.module.css';

interface Resource {
  title: string;
  url: string;
}

interface ArticleResourceProps {
  references: Resource[];
  relatedWork: Resource[];
}

export function ArticleResource({ references, relatedWork }: ArticleResourceProps) {
  if (references.length === 0 && relatedWork.length === 0) return null;

  return (
    <div className={styles.container}>
      {references.length > 0 && (
        <div className={styles.section}>
          <h3 className={`${styles.title} font-zzz`}>References & Resources</h3>
          <ul className={styles.list}>
            {references.map((ref, i) => (
              <li key={i}>
                <a href={ref.url} target="_blank" rel="noopener noreferrer" className={`${styles.link} font-body`}>
                  <ArrowRight size={14} className={styles.icon} />
                  {ref.title}
                  <ExternalLink size={12} className={styles.externalIcon} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {relatedWork.length > 0 && (
        <div className={styles.section}>
          <h3 className={`${styles.title} font-zzz`}>Related Work</h3>
          <ul className={styles.list}>
            {relatedWork.map((work, i) => (
              <li key={i}>
                <a href={work.url} target="_blank" rel="noopener noreferrer" className={`${styles.link} font-body`}>
                  <ArrowRight size={14} className={styles.icon} />
                  {work.title}
                  <ExternalLink size={12} className={styles.externalIcon} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
