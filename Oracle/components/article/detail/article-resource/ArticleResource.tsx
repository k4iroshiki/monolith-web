"use client";

import {
  BookOpen,
  ExternalLink,
  Figma,
  Github,
  HardDrive,
  Link as LinkIcon,
  Play,
} from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import type { PostResource, ResourceType } from "@/types/post";
import styles from "./ArticleResource.module.css";

interface ArticleResourceProps {
  resources?: PostResource[];
}

const TYPE_META: Record<
  ResourceType,
  {
    label: string;
    Icon: React.ComponentType<{ size?: number; className?: string }>;
  }
> = {
  LIVE_DEMO: { label: "Live Demo", Icon: Play },
  SOURCE_CODE: { label: "Source Code", Icon: Github },
  ASSETS: { label: "Assets", Icon: HardDrive },
  DOCUMENTATION: { label: "Documentation", Icon: BookOpen },
  DESIGN: { label: "Design", Icon: Figma },
  OTHER: { label: "Resource", Icon: LinkIcon },
};

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function ArticleResource({ resources = [] }: ArticleResourceProps) {
  const { t } = useOracleTranslation();
  if (resources.length === 0) return null;

  return (
    <section className={styles.footer} aria-label={t.articleDetail.resourcesHeading}>
      <div className={styles.header}>
        <h3 className={`${styles.heading} font-mono`}>
          {t.articleDetail.resourcesHeading}
        </h3>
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
                <span className={styles.iconWrapper} aria-hidden="true">
                  <Icon size={14} />
                </span>

                <span className={styles.textGroup}>
                  <span className={`${styles.typeLabel} font-mono`}>
                    {meta.label}
                  </span>
                  {resource.description && (
                    <span className={styles.description}>
                      {resource.description}
                    </span>
                  )}
                </span>

                <span className={`${styles.urlPreview} font-mono`}>
                  {getHostname(resource.url)}
                </span>

                <ExternalLink
                  size={12}
                  className={styles.externalIcon}
                  aria-hidden="true"
                />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
