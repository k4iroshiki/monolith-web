import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ContentLanguage, PostCategory, PostStatus } from '@prisma/client';
import { PostsService } from './posts.service';
import { PrismaService } from '@/config/database';
import { ResourceNotFoundException, ResourceAlreadyExistsException } from '@/common/exceptions';

// ── Prisma mock ───────────────────────────────────────────────────────────────

const mockPost = {
  id: 'post-id-1',
  title: 'Belajar Monorepo',
  slug: 'belajar-monorepo',
  excerpt: 'Artikel tentang monorepo.',
  content: 'Konten panjang artikel ini cukup banyak untuk dihitung read time.',
  coverImage: 'https://cdn.example.com/cover.jpg',
  category: PostCategory.DEVELOPMENT,
  status: PostStatus.ACTIVE,
  featured: false,
  language: ContentLanguage.ID,
  translationGroupId: 'group-uuid-1',
  expectedDate: null,
  resources: [],
  tags: [{ id: 'tag-1', slug: 'nestjs', label: 'NestJS' }],
  publishedAt: new Date('2026-12-01T00:00:00.000Z'),
  createdAt: new Date('2026-12-01T00:00:00.000Z'),
  updatedAt: new Date('2026-12-01T00:00:00.000Z'),
};

const mockForkedPost = {
  ...mockPost,
  id: 'post-id-2',
  slug: 'belajar-monorepo-en',
  language: ContentLanguage.EN,
  status: PostStatus.DRAFT,
  publishedAt: null,
};

const prismaServiceMock = {
  post: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
    groupBy: jest.fn(),
  },
  seriesPost: {
    findFirst: jest.fn(),
  },
  $queryRaw: jest.fn(),
  $transaction: jest.fn((fn: (tx: any) => Promise<any>) => fn(prismaServiceMock.post)),
};

// ── Setup ─────────────────────────────────────────────────────────────────────

describe('PostsService — forkPost', () => {
  let service: PostsService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostsService,
        { provide: PrismaService, useValue: prismaServiceMock },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue(undefined),
          },
        },
      ],
    }).compile();

    service = module.get<PostsService>(PostsService);
  });

  // ── fork berhasil (ID → EN) ──────────────────────────────────────────────

  it('forks an ID article into an EN draft with slug suffix -en', async () => {
    // Sumber artikel ditemukan
    prismaServiceMock.post.findUnique
      .mockResolvedValueOnce(mockPost)   // findUnique untuk source
      .mockResolvedValueOnce(null);      // deduplicateSlug: 'belajar-monorepo-en' belum ada

    // Belum ada versi EN di grup
    prismaServiceMock.post.findFirst.mockResolvedValueOnce(null);

    // $transaction mock langsung kembalikan hasil create
    prismaServiceMock.$transaction.mockImplementationOnce(async (fn: any) => {
      return fn({
        post: {
          create: jest.fn().mockResolvedValue(mockForkedPost),
        },
      });
    });

    const result = await service.forkPost('belajar-monorepo', { targetLanguage: ContentLanguage.EN });

    expect(result.data.language).toBe(ContentLanguage.EN);
    expect(result.data.slug).toBe('belajar-monorepo-en');
    expect(result.data.status).toBe(PostStatus.DRAFT);
    expect(result.data.translationGroupId).toBe('group-uuid-1');
  });

  // ── tolak jika versi bahasa target sudah ada di grup ────────────────────

  it('throws ResourceAlreadyExistsException when target language version already exists', async () => {
    prismaServiceMock.post.findUnique.mockResolvedValueOnce(mockPost);
    // Ada versi EN
    prismaServiceMock.post.findFirst.mockResolvedValueOnce({ id: 'post-id-2' });

    await expect(
      service.forkPost('belajar-monorepo', { targetLanguage: ContentLanguage.EN }),
    ).rejects.toThrow(ResourceAlreadyExistsException);
  });

  // ── tolak jika artikel sumber tidak ditemukan ────────────────────────────

  it('throws ResourceNotFoundException when source post does not exist', async () => {
    prismaServiceMock.post.findUnique.mockResolvedValueOnce(null);

    await expect(
      service.forkPost('slug-tidak-ada', { targetLanguage: ContentLanguage.EN }),
    ).rejects.toThrow(ResourceNotFoundException);
  });

  // ── slug bentrok → suffix -en-2 ──────────────────────────────────────────

  it('appends -en-2 when -en slug is already taken', async () => {
    prismaServiceMock.post.findUnique
      .mockResolvedValueOnce(mockPost)   // source
      .mockResolvedValueOnce({ id: 'other' }) // 'belajar-monorepo-en' sudah ada
      .mockResolvedValueOnce(null);           // 'belajar-monorepo-en-2' bebas

    prismaServiceMock.post.findFirst.mockResolvedValueOnce(null);

    const forkedWithSuffix = { ...mockForkedPost, slug: 'belajar-monorepo-en-2' };
    prismaServiceMock.$transaction.mockImplementationOnce(async (fn: any) => {
      return fn({
        post: { create: jest.fn().mockResolvedValue(forkedWithSuffix) },
      });
    });

    const result = await service.forkPost('belajar-monorepo', { targetLanguage: ContentLanguage.EN });
    expect(result.data.slug).toBe('belajar-monorepo-en-2');
  });

  // ── revalidasi dipanggil setelah fork berhasil ───────────────────────────

  it('triggers blog revalidation with post.created event after successful fork', async () => {
    const revalidateUrl = 'https://oracle.example.com/api/revalidate';
    const revalidateSecret = 'secret-token';

    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock;

    prismaServiceMock.post.findUnique
      .mockResolvedValueOnce(mockPost)
      .mockResolvedValueOnce(null);

    prismaServiceMock.post.findFirst.mockResolvedValueOnce(null);

    prismaServiceMock.$transaction.mockImplementationOnce(async (fn: any) => {
      return fn({
        post: { create: jest.fn().mockResolvedValue(mockForkedPost) },
      });
    });

    // Simulasi config mengembalikan URL revalidasi
    const configSpy = jest
      .spyOn(service['configService'], 'get')
      .mockImplementation((key: string) => {
        if (key === 'blog.revalidateUrl') return revalidateUrl;
        if (key === 'blog.revalidateSecret') return revalidateSecret;
        return undefined;
      });

    await service.forkPost('belajar-monorepo', { targetLanguage: ContentLanguage.EN });

    // Beri waktu fire-and-forget settle
    await new Promise((r) => setTimeout(r, 50));

    expect(fetchMock).toHaveBeenCalledWith(
      revalidateUrl,
      expect.objectContaining({
        method: 'POST',
        body: expect.stringContaining('"event":"post.created"'),
      }),
    );

    configSpy.mockRestore();
  });

  // ── fork dua arah: EN → ID ───────────────────────────────────────────────

  it('forks an EN article into an ID version without -en suffix', async () => {
    const enPost = { ...mockPost, id: 'post-en-1', slug: 'belajar-monorepo-en', language: ContentLanguage.EN };
    const idForked = { ...mockPost, id: 'post-id-new', slug: 'belajar-monorepo', status: PostStatus.DRAFT, publishedAt: null };

    prismaServiceMock.post.findUnique
      .mockResolvedValueOnce(enPost)
      .mockResolvedValueOnce(null); // slug 'belajar-monorepo' belum ada

    prismaServiceMock.post.findFirst.mockResolvedValueOnce(null);

    prismaServiceMock.$transaction.mockImplementationOnce(async (fn: any) => {
      return fn({ post: { create: jest.fn().mockResolvedValue(idForked) } });
    });

    const result = await service.forkPost('belajar-monorepo-en', { targetLanguage: ContentLanguage.ID });

    expect(result.data.language).toBe(ContentLanguage.ID);
    expect(result.data.status).toBe(PostStatus.DRAFT);
    expect(result.data.slug).toBe('belajar-monorepo');
  });
});
