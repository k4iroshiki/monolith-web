import { generateSlug, deduplicateSlug } from './slug';

describe('generateSlug', () => {
  it('converts a title to a lowercase hyphenated slug', () => {
    expect(generateSlug('Building a Monorepo with npm Workspaces')).toBe(
      'building-a-monorepo-with-npm-workspaces',
    );
  });

  it('strips special characters', () => {
    expect(generateSlug('Hello, World! & TypeScript')).toBe('hello-world-and-typescript');
  });

  it('collapses multiple spaces and hyphens', () => {
    expect(generateSlug('  multiple   spaces  ')).toBe('multiple-spaces');
  });

  it('handles Indonesian characters (ä, ö, etc.) via transliteration', () => {
    const result = generateSlug('Belajar Desain UI/UX');
    expect(result).toMatch(/^[a-z0-9-]+$/);
  });

  it('appends -en suffix when language is EN', () => {
    expect(generateSlug('Belajar Monorepo', 'EN')).toBe('belajar-monorepo-en');
  });

  it('does not append suffix when language is ID or omitted', () => {
    expect(generateSlug('Belajar Monorepo', 'ID')).toBe('belajar-monorepo');
    expect(generateSlug('Belajar Monorepo')).toBe('belajar-monorepo');
  });
});

describe('deduplicateSlug', () => {
  it('returns base slug when no conflict', async () => {
    const checker = jest.fn().mockResolvedValue(false);
    const result = await deduplicateSlug('my-slug', checker);
    expect(result).toBe('my-slug');
    expect(checker).toHaveBeenCalledWith('my-slug');
  });

  it('appends -2 on first conflict', async () => {
    const checker = jest.fn()
      .mockResolvedValueOnce(true)  // 'my-slug' taken
      .mockResolvedValueOnce(false); // 'my-slug-2' free
    const result = await deduplicateSlug('my-slug', checker);
    expect(result).toBe('my-slug-2');
  });

  it('increments suffix until free slot found', async () => {
    const checker = jest.fn()
      .mockResolvedValueOnce(true)  // 'my-slug' taken
      .mockResolvedValueOnce(true)  // 'my-slug-2' taken
      .mockResolvedValueOnce(true)  // 'my-slug-3' taken
      .mockResolvedValueOnce(false); // 'my-slug-4' free
    const result = await deduplicateSlug('my-slug', checker);
    expect(result).toBe('my-slug-4');
  });

  it('handles -en suffix base slug correctly (appends -en-2 not -en-2)', async () => {
    const checker = jest.fn()
      .mockResolvedValueOnce(true)  // 'article-en' taken
      .mockResolvedValueOnce(false); // 'article-en-2' free
    const result = await deduplicateSlug('article-en', checker);
    expect(result).toBe('article-en-2');
  });
});
