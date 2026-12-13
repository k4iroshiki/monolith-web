"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { Check, Copy, Link2, Maximize2, X } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./Content.module.css";

interface MarkdownContentProps {
  content: string;
  className?: string;
}

/**
 * Buang judul H1 di paling awal markdown jika penulis mengulang judul artikel
 * sebagai `# Heading` di baris pertama konten.
 */
function stripLeadingH1(markdown: string): string {
  return markdown.replace(/^\s*#\s+[^\r\n]+(?:\r?\n){1,2}/, "");
}

function CodeBlock({
  children,
  ...props
}: React.HTMLAttributes<HTMLPreElement>) {
  const { t } = useOracleTranslation();
  const preRef = useRef<HTMLPreElement | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = preRef.current?.innerText ?? "";
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className={styles.codeBlockWrapper}>
      <button
        type="button"
        onClick={handleCopy}
        className={`${styles.codeCopyBtn} font-mono`}
        aria-label={copied ? t.articleDetail.codeCopied : t.articleDetail.copyCode}
      >
        {copied ? (
          <Check size={12} aria-hidden="true" />
        ) : (
          <Copy size={12} aria-hidden="true" />
        )}
        <span>{copied ? t.articleDetail.codeCopied : t.articleDetail.copyCode}</span>
      </button>
      <pre ref={preRef} {...props}>
        {children}
      </pre>
    </div>
  );
}

function HeadingWithAnchor({
  level,
  id,
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement> & { level: 2 | 3 | 4 }) {
  const { t } = useOracleTranslation();
  const Tag = `h${level}` as "h2" | "h3" | "h4";

  return (
    <Tag id={id} className={styles.headingAnchorHost} {...props}>
      <span>{children}</span>
      {id && (
        <a
          href={`#${id}`}
          className={styles.headingAnchorLink}
          aria-label={t.articleDetail.headingAnchorLabel}
        >
          <Link2 size={15} aria-hidden="true" />
        </a>
      )}
    </Tag>
  );
}

export function MarkdownContent({ content, className }: MarkdownContentProps) {
  const { t } = useOracleTranslation();
  const [lightboxSrc, setLightboxSrc] = useState<{
    src: string;
    alt: string;
  } | null>(null);

  const cleanedContent = useMemo(() => stripLeadingH1(content), [content]);

  useEffect(() => {
    if (!lightboxSrc) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxSrc(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxSrc]);

  const components: Components = useMemo(
    () => ({
      h2: ({ children, ...props }) => (
        <HeadingWithAnchor level={2} {...props}>
          {children}
        </HeadingWithAnchor>
      ),
      h3: ({ children, ...props }) => (
        <HeadingWithAnchor level={3} {...props}>
          {children}
        </HeadingWithAnchor>
      ),
      h4: ({ children, ...props }) => (
        <HeadingWithAnchor level={4} {...props}>
          {children}
        </HeadingWithAnchor>
      ),
      pre: ({ children, ...props }) => (
        <CodeBlock {...props}>{children}</CodeBlock>
      ),
      table: ({ children, ...props }) => (
        <div className={styles.tableWrapper}>
          <table {...props}>{children}</table>
        </div>
      ),
      img: ({ src, alt }) => {
        if (typeof src !== "string" || !src) return null;
        return (
          <button
            type="button"
            className={styles.imageZoomBtn}
            onClick={() => setLightboxSrc({ src, alt: alt ?? "" })}
            aria-label={`${t.articleDetail.zoomImageLabel}${alt ? `: ${alt}` : ""}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt ?? ""} loading="lazy" />
            <span className={styles.imageZoomBadge} aria-hidden="true">
              <Maximize2 size={13} />
            </span>
          </button>
        );
      },
    }),
    [t.articleDetail.zoomImageLabel],
  );

  return (
    <>
      <div className={`prose ${styles.proseRoot} ${className ?? ""}`}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeSlug]}
          components={components}
        >
          {cleanedContent}
        </ReactMarkdown>
      </div>

      {lightboxSrc && (
        <div
          className={styles.lightboxOverlay}
          role="dialog"
          aria-modal="true"
          aria-label={lightboxSrc.alt || t.articleDetail.zoomImageLabel}
          onClick={() => setLightboxSrc(null)}
        >
          <button
            type="button"
            className={styles.lightboxClose}
            onClick={() => setLightboxSrc(null)}
            aria-label={t.articleDetail.closeLightboxLabel}
            autoFocus
          >
            <X size={20} aria-hidden="true" />
          </button>

          <div
            className={styles.lightboxFrame}
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxSrc.src}
              alt={lightboxSrc.alt}
              className={styles.lightboxImg}
            />
          </div>
        </div>
      )}
    </>
  );
}
