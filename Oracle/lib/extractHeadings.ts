/**
 * extractHeadings.ts
 * Parse H2, H3, H4 headings dari markdown content untuk Table of Contents.
 * ID yang dihasilkan identik dengan konvensi rehype-slug.
 */

export interface TocItem {
  id: string;
  text: string;
  level: number; // 2 = h2, 3 = h3, 4 = h4
  readTime?: string; // estimasi waktu baca section ini
}

/** Hasilkan ID sesuai konvensi rehype-slug */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')    // buang karakter khusus (non-word, bukan spasi/dash)
    .replace(/[\s_]+/g, '-')     // spasi & underscore → '-'
    .replace(/^-+|-+$/g, '');    // trim dash di awal/akhir
}

/** Estimasi waktu baca berdasarkan jumlah kata, WPM = 200 */
function estimateReadTime(wordCount: number): string {
  if (wordCount < 100) return '< 1 min';
  const minutes = Math.round(wordCount / 200);
  return minutes <= 1 ? '1 min' : `${minutes} min`;
}

/**
 * Ambil teks murni (tanpa markdown inline markup) dari sebuah baris heading.
 * Contoh: "**Bold** text `code`" → "Bold text code"
 */
function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[.*?\]\(.*?\)/g, '')         // hapus images
    .replace(/\[([^\]]+)\]\(.*?\)/g, '$1')   // links → text
    .replace(/(`{1,3})(.*?)\1/g, '$2')       // inline code
    .replace(/(\*{1,3}|_{1,3})(.*?)\1/g, '$2') // bold/italic
    .replace(/~~(.*?)~~/g, '$1')             // strikethrough
    .trim();
}

/** Hitung jumlah kata dalam sebuah string */
function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Extract H2, H3, H4 dari markdown content.
 * Menambahkan estimasi readTime per section berdasarkan konten di antara heading.
 */
export function extractHeadings(markdown: string): TocItem[] {
  // Regex untuk heading + konten (multi-line)
  const headingRegex = /^(#{2,4})\s+(.+)$/gm;

  interface RawHeading {
    level: number;
    text: string;
    id: string;
    startIndex: number; // posisi akhir baris heading ini di string markdown
  }

  const rawHeadings: RawHeading[] = [];

  let match: RegExpExecArray | null;
  while ((match = headingRegex.exec(markdown)) !== null) {
    const level = match[1].length;
    const rawText = stripInlineMarkdown(match[2]);

    const id = slugify(rawText);
    if (!id) continue;

    rawHeadings.push({
      level,
      text: rawText,
      id,
      // index tepat setelah akhir baris heading ini
      startIndex: match.index + match[0].length,
    });
  }

  if (rawHeadings.length === 0) return [];

  // Hitung readTime per section
  const items: TocItem[] = rawHeadings.map((heading, i) => {
    // Tentukan akhir section ini: heading berikutnya dengan level <= current, atau akhir dokumen
    let sectionEnd = markdown.length;
    for (let j = i + 1; j < rawHeadings.length; j++) {
      if (rawHeadings[j].level <= heading.level) {
        // Gunakan startIndex heading berikutnya sebagai batas section
        // Cari posisi awal baris heading-j (sebelum teks heading-j)
        sectionEnd = rawHeadings[j].startIndex - rawHeadings[j].text.length - (rawHeadings[j].level + 1); // approximate
        // Lebih aman: gunakan headingRegex match index kalau tersedia
        // Kita simpan startIndex heading berikutnya saja sudah cukup
        sectionEnd = rawHeadings[j].startIndex;
        break;
      }
    }

    const sectionContent = markdown.slice(heading.startIndex, sectionEnd);
    // Strip markdown markup dari konten section sebelum menghitung kata
    const plainText = sectionContent
      .replace(/^#{1,6}\s+.+$/gm, '')          // hapus sub-headings
      .replace(/!\[.*?\]\(.*?\)/g, '')          // hapus images
      .replace(/\[([^\]]+)\]\(.*?\)/g, '$1')    // links → text
      .replace(/```[\s\S]*?```/g, '')           // code blocks
      .replace(/`[^`]*`/g, '')                  // inline code
      .replace(/(\*{1,3}|_{1,3})(.*?)\1/g, '$2') // bold/italic
      .replace(/~~(.*?)~~/g, '$1')             // strikethrough
      .replace(/^[-*+]\s+/gm, '')               // list markers
      .replace(/^\d+\.\s+/gm, '')               // ordered list markers
      .replace(/^>\s*/gm, '')                   // blockquote markers
      .replace(/\|.*\|/g, '')                   // table rows
      .replace(/[-|:]+/g, '')                   // table separators
      .trim();

    const words = countWords(plainText);
    const readTime = estimateReadTime(words);

    return {
      id: heading.id,
      text: heading.text,
      level: heading.level,
      readTime,
    };
  });

  return items;
}
