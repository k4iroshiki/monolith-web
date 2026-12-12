import matter from "gray-matter";

/**
 * Parse frontmatter dari konten markdown string.
 * Dipakai untuk Reports (blog posts) yang disimpan di database sebagai markdown.
 *
 * @example
 * const { data, content } = parseFrontmatter(markdownString)
 * // data = { title, date, tags, status }
 * // content = markdown body tanpa frontmatter
 */
export function parseFrontmatter<T = Record<string, unknown>>(
  raw: string,
): { data: T; content: string } {
  const { data, content } = matter(raw);
  return { data: data as T, content };
}

/**
 * Estimasi reading time dari konten markdown (dalam menit).
 * Rata-rata 200 kata per menit.
 */
export function estimateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

/**
 * Ekstrak plain text dari markdown (hapus semua syntax).
 * Berguna untuk preview/excerpt.
 */
export function extractExcerpt(content: string, maxLength = 160): string {
  const plain = content
    .replace(/#{1,6}\s+/g, "")       // hapus heading
    .replace(/\*\*|__/g, "")         // hapus bold
    .replace(/\*|_/g, "")            // hapus italic
    .replace(/`{1,3}[^`]*`{1,3}/g, "") // hapus code
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // hapus link, simpan teks
    .replace(/\n+/g, " ")            // ganti newline dengan spasi
    .trim();

  if (plain.length <= maxLength) return plain;
  return plain.slice(0, maxLength).replace(/\s+\S*$/, "") + "…";
}

/**
 * Config plugin untuk ReactMarkdown.
 * Dipakai di komponen MarkdownRenderer.
 */
export { default as remarkGfm } from "remark-gfm";
export { default as rehypeHighlight } from "rehype-highlight";
export { default as rehypeSlug } from "rehype-slug";
export { default as rehypeAutolinkHeadings } from "rehype-autolink-headings";
