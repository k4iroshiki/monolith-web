import slugify from 'slugify';
import { ContentLanguage } from '@prisma/client';

/**
 * Konversi judul ke slug URL-safe.
 * Jika language = EN, tambahkan suffix -en.
 */
export function generateSlug(title: string, language?: ContentLanguage | string): string {
  const base = slugify(title, {
    lower: true,
    strict: true,
    trim: true,
    replacement: '-',
  });
  if (language === ContentLanguage.EN || language === 'EN') {
    return `${base}-en`;
  }
  return base;
}

/**
 * Pastikan slug belum dipakai. Jika dipakai, tambahkan -2, -3, dst.
 * @param base   Slug awal (misalnya 'artikel-saya-en')
 * @param exists Fungsi async yang mengembalikan true jika slug sudah ada
 */
export async function deduplicateSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>,
): Promise<string> {
  if (!(await exists(base))) return base;

  let counter = 2;
  while (true) {
    const candidate = `${base}-${counter}`;
    if (!(await exists(candidate))) return candidate;
    counter++;
  }
}
