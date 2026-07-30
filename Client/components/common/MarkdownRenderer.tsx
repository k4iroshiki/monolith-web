import ReactMarkdown from "react-markdown";
import {
  remarkGfm,
  rehypeHighlight,
  rehypeSlug,
  rehypeAutolinkHeadings,
} from "@/lib/markdown";
import { cn } from "@/utils";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

/**
 * MarkdownRenderer — render konten markdown menjadi HTML terformat.
 * Dipakai untuk Reports/Field Log sesuai DESIGN-SYSTEM.md §6.
 *
 * Styling via Tailwind Typography (@tailwindcss/typography) dengan
 * override untuk menyesuaikan design system Kairoshi (dark, monospace).
 */
export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  return (
    <div
      className={cn(
        // Tailwind typography base
        "prose prose-invert max-w-none",
        // Override tipografi
        "prose-headings:font-mono prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-white",
        "prose-p:font-mono prose-p:text-[#E0E0E0] prose-p:leading-relaxed",
        "prose-a:text-[#14B8A6] prose-a:no-underline hover:prose-a:text-[#00F5FF]",
        // Blockquote — border kiri aksen
        "prose-blockquote:border-l-[#14B8A6] prose-blockquote:border-l-2 prose-blockquote:bg-[#1A1B20] prose-blockquote:px-4 prose-blockquote:py-1 prose-blockquote:not-italic prose-blockquote:text-[#9CA3AF]",
        // Code inline
        "prose-code:font-mono prose-code:text-[#14B8A6] prose-code:bg-[#1A1B20] prose-code:px-1 prose-code:py-0.5 prose-code:rounded-sm prose-code:text-sm prose-code:before:content-none prose-code:after:content-none",
        // Code block
        "prose-pre:bg-[#050505] prose-pre:border prose-pre:border-[#2A2D35] prose-pre:rounded-none prose-pre:overflow-x-auto",
        // List
        "prose-ul:text-[#E0E0E0] prose-ol:text-[#E0E0E0]",
        "prose-li:marker:text-[#14B8A6]",
        // HR
        "prose-hr:border-[#2A2D35]",
        // Strong
        "prose-strong:text-white prose-strong:font-bold",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          rehypeHighlight,
          rehypeSlug,
          [rehypeAutolinkHeadings, { behavior: "wrap" }],
        ]}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
