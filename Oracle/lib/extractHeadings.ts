/**
 * extractHeadings.ts
 * Parse H2, H3, H4 headings dari markdown content untuk Table of Contents.
 * Mengabaikan heading di dalam fenced code blocks dan mendeduplikasi slug
 * agar identik dengan konvensi rehype-slug (github-slugger).
 */

export interface TocItem {
  id: string;
  text: string;
  level: number; // 2 = h2, 3 = h3, 4 = h4
  readTime?: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function estimateReadTime(wordCount: number): string {
  if (wordCount < 100) return "< 1 min";
  const minutes = Math.round(wordCount / 200);
  return minutes <= 1 ? "1 min" : `${minutes} min`;
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[([^\]]+)\]\(.*?\)/g, "$1")
    .replace(/(`{1,3})(.*?)\1/g, "$2")
    .replace(/(\*{1,3}|_{1,3})(.*?)\1/g, "$2")
    .replace(/~~(.*?)~~/g, "$1")
    .trim();
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function extractHeadings(markdown: string): TocItem[] {
  const lines = markdown.split(/\r?\n/);
  const slugCounts = new Map<string, number>();

  interface RawHeading {
    level: number;
    text: string;
    id: string;
    lineIndex: number;
  }

  const rawHeadings: RawHeading[] = [];
  let inCodeFence = false;
  let fenceChar = "";

  lines.forEach((line, lineIndex) => {
    const trimmed = line.trim();
    const fenceMatch = /^(```+|~~~+)/.exec(trimmed);
    if (fenceMatch) {
      const char = fenceMatch[1][0];
      if (!inCodeFence) {
        inCodeFence = true;
        fenceChar = char;
      } else if (char === fenceChar) {
        inCodeFence = false;
        fenceChar = "";
      }
      return;
    }

    if (inCodeFence) return;

    const match = /^(#{2,4})\s+(.+)$/.exec(line);
    if (!match) return;

    const level = match[1].length;
    const rawText = stripInlineMarkdown(match[2]);
    const baseId = slugify(rawText);
    if (!baseId) return;

    const count = slugCounts.get(baseId) ?? 0;
    slugCounts.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count}`;

    rawHeadings.push({ level, text: rawText, id, lineIndex });
  });

  if (rawHeadings.length === 0) return [];

  return rawHeadings.map((heading, i) => {
    let endLine = lines.length;
    for (let j = i + 1; j < rawHeadings.length; j++) {
      if (rawHeadings[j].level <= heading.level) {
        endLine = rawHeadings[j].lineIndex;
        break;
      }
    }

    const sectionContent = lines.slice(heading.lineIndex + 1, endLine).join("\n");
    const plainText = sectionContent
      .replace(/^#{1,6}\s+.+$/gm, "")
      .replace(/!\[.*?\]\(.*?\)/g, "")
      .replace(/\[([^\]]+)\]\(.*?\)/g, "$1")
      .replace(/```[\s\S]*?```/g, "")
      .replace(/`[^`]*`/g, "")
      .replace(/(\*{1,3}|_{1,3})(.*?)\1/g, "$2")
      .replace(/~~(.*?)~~/g, "$1")
      .replace(/^[-*+]\s+/gm, "")
      .replace(/^\d+\.\s+/gm, "")
      .replace(/^>\s*/gm, "")
      .replace(/\|.*\|/g, "")
      .replace(/[-|:]+/g, "")
      .trim();

    return {
      id: heading.id,
      text: heading.text,
      level: heading.level,
      readTime: estimateReadTime(countWords(plainText)),
    };
  });
}
