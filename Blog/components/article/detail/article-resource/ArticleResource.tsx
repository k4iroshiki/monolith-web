import { ExternalLink, Play, Github, HardDrive, BookOpen, Figma, Link } from 'lucide-react';
import type { PostResource, ResourceType } from '@/types/post';
import styles from './ArticleResource.module.css';

interface ArticleResourceProps {
  resources?: PostResource[];
}

// Label dan icon per type
const TYPE_META: Record<ResourceType, { label: string; Icon: React.ComponentType<{ size?: number; className?: string }> }> = {
  LIVE_DEMO:     { label: 'Live Demo',     Icon: Play      },
  SOURCE_CODE:   { label: 'Source Code',   Icon: Github    },
  ASSETS:        { label: 'Assets',        Icon: HardDrive },
  DOCUMENTATION: { label: 'Documentation', Icon: BookOpen  },
  DESIGN:        { label: 'Design',        Icon: Figma     },
  OTHER:         { label: 'Resource',      Icon: Link      },
};

export function ArticleResource({ resources = [] }: ArticleResourceProps) {
  if (resources.length === 0) return null;

  return (
    <footer className={styles.footer}>
      <div className={styles.divider} />

      <div className={styles.header}>
        <h3 className={`${styles.heading} font-mono`}>Resources</h3>
        <span className={`${styles.count} font-mono`}>{resources.length}</span>
      </div>

      <ul className={styles.list}>
        {resources.map((resource, i) => {
          const meta = TYPE_META[resource.type] ?? TYPE_META.OTHER;
          const { Icon } = meta;

          return (
            <li key={i} className={styles.item}>
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
              >
                {/* Type icon */}
                <span className={styles.iconWrapper} aria-hidden="true">
                  <Icon size={14} />
                </span>

                {/* Label dan deskripsi */}
                <span className={styles.textGroup}>
                  <span className={`${styles.typeLabel} font-mono`}>{meta.label}</span>
                  {resource.description && (
                    <span className={`${styles.description} font-body`}>
                      {resource.description}
                    </span>
                  )}
                </span>

                {/* URL singkat */}
                <span className={`${styles.urlPreview} font-mono`}>
                  {new URL(resource.url).hostname.replace('www.', '')}
                </span>

                <ExternalLink size={11} className={styles.externalIcon} aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ul>
    </footer>
  );
}
