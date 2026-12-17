// =============================================================================
// KairoshiPortfolio — Posts Service
// =============================================================================
// Listing dikembalikan per translationGroupId (satu item per artikel,
// berisi ringkasan semua versi bahasa yang masuk scope query).

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '@/config/database';
import { ResponseHelper } from '@/common/response';
import { ResourceNotFoundException, ResourceAlreadyExistsException } from '@/common/exceptions';
import { ContentLanguage, PostStatus, Prisma } from '@prisma/client';
import { CreatePostDto } from './dto/create-posts.dto';
import { UpdatePostDto } from './dto/update-posts.dto';
import { PostQueryDto } from './dto/post-query.dto';
import { ForkPostDto } from './dto/fork-post.dto';
import { generateSlug, deduplicateSlug } from '@/utils/slug';

// ── Read-time calculator ───────────────────────────────────────────────────────
const WORDS_PER_MINUTE = 200;

function calculateReadTime(content: string): string {
  const wordCount = content.trim().split(/\s+/).length;
  const minutes = Math.ceil(wordCount / WORDS_PER_MINUTE);
  return `${minutes} min read`;
}

const PUBLIC_STATUSES: PostStatus[] = [
  PostStatus.ACTIVE,
  PostStatus.ONGOING,
  PostStatus.RESOLVED,
];

const LANGUAGE_RANK: Record<string, number> = { ID: 0, EN: 1 };

type PostWithRelations = Prisma.PostGetPayload<{ include: { tags: true } }>;

// ── Service ───────────────────────────────────────────────────────────────────
@Injectable()
export class PostsService {
  private readonly logger = new Logger(PostsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  // ── Blog revalidation webhook ──────────────────────────────────────────────
  /**
   * Panggil Blog /api/revalidate setelah mutasi post.
   * Fire-and-forget: kegagalan di-log tapi tidak menggagalkan respons API.
   */
  private async triggerBlogRevalidation(
    event: 'post.created' | 'post.updated' | 'post.deleted',
    slug?: string,
    oldSlug?: string,
  ): Promise<void> {
    const revalidateUrl = this.configService.get<string>('blog.revalidateUrl');
    const revalidateSecret = this.configService.get<string>('blog.revalidateSecret');

    if (!revalidateUrl || !revalidateSecret) {
      this.logger.warn('BLOG_REVALIDATE_URL or BLOG_REVALIDATE_SECRET not set — skipping revalidation');
      return;
    }

    try {
      const res = await fetch(revalidateUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret: revalidateSecret, event, slug, oldSlug }),
        signal: AbortSignal.timeout(5000),
      });

      if (!res.ok) {
        this.logger.warn(`Blog revalidation failed: HTTP ${res.status} for event=${event} slug=${slug} oldSlug=${oldSlug}`);
      } else {
        this.logger.log(`Blog revalidated: event=${event} slug=${slug ?? 'n/a'} oldSlug=${oldSlug ?? 'n/a'}`);
      }
    } catch (err) {
      this.logger.warn(`Blog revalidation error: ${String(err)}`);
    }
  }

  // ── Helpers: summary & grouping ─────────────────────────────────────────────

  private attachReadTime<T extends { content: string }>(post: T): T & { readTime: string } {
    return { ...post, readTime: calculateReadTime(post.content) };
  }

  private toSummary(post: PostWithRelations) {
    return {
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      coverImage: post.coverImage,
      category: post.category,
      status: post.status,
      featured: post.featured,
      language: post.language,
      translationGroupId: post.translationGroupId,
      expectedDate: post.expectedDate,
      tags: post.tags,
      readTime: calculateReadTime(post.content),
      publishedAt: post.publishedAt,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    };
  }

  private pickPrimary(records: PostWithRelations[]): PostWithRelations {
    const sorted = [...records].sort((a, b) => {
      const publishedRank = (p: PostWithRelations) =>
        PUBLIC_STATUSES.includes(p.status) ? 0 : 1;
      const diff = publishedRank(a) - publishedRank(b);
      if (diff !== 0) return diff;
      return (LANGUAGE_RANK[a.language] ?? 9) - (LANGUAGE_RANK[b.language] ?? 9);
    });
    return sorted[0];
  }

  private sortTranslations(records: PostWithRelations[]) {
    return [...records].sort(
      (a, b) => (LANGUAGE_RANK[a.language] ?? 9) - (LANGUAGE_RANK[b.language] ?? 9),
    );
  }

  private buildGroupItem(records: PostWithRelations[]) {
    const primary = this.pickPrimary(records);
    const sorted = this.sortTranslations(records);
    const translations = sorted.map((r) => this.toSummary(r));
    const availableLanguages = sorted.map((r) => ({
      language: r.language,
      slug: r.slug,
      status: r.status,
    }));
    return {
      ...this.toSummary(primary),
      translations,
      availableLanguages,
    };
  }

  /**
   * Pagination level translationGroupId. Urutan grup dihitung dari agregat
   * record di dalamnya (publishedAt/createdAt/updatedAt/title) sehingga filter
   * dan pencarian bekerja "versi mana pun cocok".
   */
  private async findGroups(
    query: PostQueryDto & Required<{ page: number; limit: number; search: string; sortBy: string; sortOrder: 'asc' | 'desc' }>,
    statuses: PostStatus[] | null,
  ) {
    const { page, limit, sortBy, sortOrder, category, status, tags, featured, search } = query;
    const skip = (page - 1) * limit;

    const recordWhere: Prisma.PostWhereInput = {
      ...(statuses ? { status: { in: statuses } } : {}),
      ...(status ? { status } : {}),
      ...(category ? { category } : {}),
      ...(featured !== undefined ? { featured } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { excerpt: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    let tagGroupIds: string[] | null = null;
    if (tags?.length) {
      const rows = await this.prisma.post.findMany({
        where: { ...recordWhere, tags: { some: { slug: { in: tags } } } },
        select: { translationGroupId: true },
        distinct: ['translationGroupId'],
      });
      tagGroupIds = rows.map((r) => r.translationGroupId);
      if (tagGroupIds.length === 0) {
        return { items: [], total: 0 };
      }
    }

    const conds = [Prisma.sql`TRUE`];
    if (statuses) {
      conds.push(
        Prisma.sql`p.status::text IN (${Prisma.join(statuses.map((s) => Prisma.sql`${s}`))})`,
      );
    }
    if (status) conds.push(Prisma.sql`p.status::text = ${status}`);
    if (category) conds.push(Prisma.sql`p.category::text = ${category}`);
    if (featured !== undefined) {
      conds.push(featured ? Prisma.sql`p.featured = TRUE` : Prisma.sql`p.featured = FALSE`);
    }
    if (search) {
      const pattern = `%${search}%`;
      conds.push(
        Prisma.sql`(p.title ILIKE ${pattern} OR p.excerpt ILIKE ${pattern})`,
      );
    }
    if (tagGroupIds) {
      conds.push(
        Prisma.sql`p.translation_group_id IN (${Prisma.join(tagGroupIds)})`,
      );
    }
    const whereSql = Prisma.sql`WHERE ${Prisma.join(conds, ' AND ')}`;

    const orderExprMap: Record<string, Prisma.Sql> = {
      publishedAt: Prisma.sql`MAX(COALESCE(p.published_at, p.created_at))`,
      createdAt: Prisma.sql`MAX(p.created_at)`,
      updatedAt: Prisma.sql`MAX(p.updated_at)`,
      title: Prisma.sql`MIN(p.title)`,
    };
    const orderExpr = orderExprMap[sortBy] ?? orderExprMap.publishedAt;
    const direction = sortOrder === 'asc' ? Prisma.sql`ASC` : Prisma.sql`DESC`;

    const gidRows = await this.prisma.$queryRaw<{ gid: string }[]>(Prisma.sql`
      SELECT p.translation_group_id AS gid
      FROM posts p
      ${whereSql}
      GROUP BY p.translation_group_id
      ORDER BY ${orderExpr} ${direction}
      LIMIT ${limit} OFFSET ${skip}
    `);
    const countRows = await this.prisma.$queryRaw<{ total: bigint }[]>(Prisma.sql`
      SELECT COUNT(DISTINCT p.translation_group_id) AS total
      FROM posts p
      ${whereSql}
    `);

    const gids = gidRows.map((r) => r.gid);
    const total = Number(countRows[0]?.total ?? 0);
    if (gids.length === 0) {
      return { items: [], total };
    }

    const records = await this.prisma.post.findMany({
      where: {
        translationGroupId: { in: gids },
        ...(statuses ? { status: { in: statuses } } : {}),
      },
      include: { tags: true },
    });

    const byGroup = new Map<string, PostWithRelations[]>();
    for (const record of records) {
      const list = byGroup.get(record.translationGroupId) ?? [];
      list.push(record);
      byGroup.set(record.translationGroupId, list);
    }

    const items = gids
      .map((gid) => byGroup.get(gid))
      .filter((list): list is PostWithRelations[] => Boolean(list && list.length))
      .map((list) => this.buildGroupItem(list));

    return { items, total };
  }

  // ── Create post (admin) ────────────────────────────────────────────────────
  async create(dto: CreatePostDto) {
    const existing = await this.prisma.post.findUnique({
      where: { slug: dto.slug },
    });
    if (existing) throw new ResourceAlreadyExistsException('Post', 'slug');

    const language = dto.language ?? ContentLanguage.ID;

    if (dto.translationGroupId) {
      const groupExists = await this.prisma.post.findFirst({
        where: { translationGroupId: dto.translationGroupId },
        select: { id: true },
      });
      if (!groupExists) {
        throw new ResourceNotFoundException('Post translation group', dto.translationGroupId);
      }
      const pairTaken = await this.prisma.post.findFirst({
        where: { translationGroupId: dto.translationGroupId, language },
        select: { id: true },
      });
      if (pairTaken) {
        throw new ResourceAlreadyExistsException('Post translation', language);
      }
    }

    const translationGroupId = dto.translationGroupId ?? crypto.randomUUID();

    const post = await this.prisma.post.create({
      data: {
        title: dto.title,
        slug: dto.slug,
        excerpt: dto.excerpt,
        content: dto.content,
        coverImage: dto.coverImage,
        category: dto.category,
        status: dto.status ?? PostStatus.DRAFT,
        featured: dto.featured ?? false,
        language,
        translationGroupId,
        expectedDate: dto.expectedDate ? new Date(dto.expectedDate) : null,
        resources: (dto.resources as any[]) ?? [],
        publishedAt:
          dto.status === PostStatus.ACTIVE ||
          dto.status === PostStatus.ONGOING
            ? new Date()
            : null,
        tags: dto.tagSlugs?.length
          ? {
              connectOrCreate: dto.tagSlugs.map((slug) => ({
                where: { slug },
                create: { slug, label: slug },
              })),
            }
          : undefined,
      },
      include: { tags: true },
    });

    this.logger.log(`Post created: ${post.slug} [${post.language}]`);
    void this.triggerBlogRevalidation('post.created', post.slug);
    return ResponseHelper.created(
      this.attachReadTime(post),
      'Post created successfully',
    );
  }

  // ── Get all posts — public (hanya ACTIVE/ONGOING/RESOLVED) ────────────────
  async findAllPublic(query: PostQueryDto & Required<{ page: number; limit: number; search: string; sortBy: string; sortOrder: 'asc' | 'desc' }>) {
    const { page, limit } = query;
    const { items, total } = await this.findGroups(query, PUBLIC_STATUSES);
    const meta = ResponseHelper.buildPaginationMeta(total, page, limit);
    return ResponseHelper.paginated(items, meta);
  }

  // ── Get all posts — admin (semua status) ──────────────────────────────────
  async findAllAdmin(query: PostQueryDto & Required<{ page: number; limit: number; search: string; sortBy: string; sortOrder: 'asc' | 'desc' }>) {
    const { page, limit } = query;
    const { items, total } = await this.findGroups(query, null);
    const meta = ResponseHelper.buildPaginationMeta(total, page, limit);
    return ResponseHelper.paginated(items, meta);
  }

  // ── Resolve Series Navigation Context ───────────────────────────────────────
  private async resolveSeriesContext(post: { id: string; translationGroupId: string }) {
    const seriesItem = await this.prisma.seriesPost.findFirst({
      where: { translationGroupId: post.translationGroupId },
      include: {
        series: {
          include: {
            posts: {
              orderBy: { order: 'asc' },
              include: {
                post: {
                  select: {
                    id: true,
                    title: true,
                    slug: true,
                    language: true,
                    translationGroupId: true,
                    status: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!seriesItem || !seriesItem.series) {
      return null;
    }

    const { series, order } = seriesItem;

    const groupMap = new Map<string, { order: number; posts: typeof series.posts[number]['post'][] }>();
    for (const sp of series.posts) {
      const entry = groupMap.get(sp.translationGroupId) ?? {
        order: sp.order,
        posts: [],
      };
      entry.posts.push(sp.post);
      groupMap.set(sp.translationGroupId, entry);
    }

    const groups = [...groupMap.entries()].sort((a, b) => a[1].order - b[1].order);
    const pickPart = (posts: typeof series.posts[number]['post'][]) => {
      const sorted = [...posts].sort(
        (a, b) => (LANGUAGE_RANK[a.language] ?? 9) - (LANGUAGE_RANK[b.language] ?? 9),
      );
      return sorted[0];
    };

    const parts = groups.map(([groupId, entry]) => {
      const primary = pickPart(entry.posts);
      return {
        order: entry.order,
        groupId,
        id: primary.id,
        title: primary.title,
        slug: primary.slug,
        translations: entry.posts.map((p) => ({
          language: p.language,
          title: p.title,
          slug: p.slug,
        })),
      };
    });

    const currentIndex = parts.findIndex((p) => p.order === order);
    const prevPart = currentIndex > 0 ? parts[currentIndex - 1] : null;
    const nextPart = currentIndex < parts.length - 1 ? parts[currentIndex + 1] : null;

    return {
      id: series.id,
      title: series.title,
      slug: series.slug,
      currentOrder: order,
      totalParts: parts.length,
      previousPost: prevPart
        ? {
            title: prevPart.title,
            slug: prevPart.slug,
            translations: prevPart.translations,
          }
        : null,
      nextPost: nextPart
        ? {
            title: nextPart.title,
            slug: nextPart.slug,
            translations: nextPart.translations,
          }
        : null,
      parts,
    };
  }

  private async findTranslationLinks(
    post: { id: string; translationGroupId: string },
    statuses: PostStatus[] | null,
  ) {
    const siblings = await this.prisma.post.findMany({
      where: {
        translationGroupId: post.translationGroupId,
        id: { not: post.id },
        ...(statuses ? { status: { in: statuses } } : {}),
      },
      select: { language: true, slug: true, status: true },
      orderBy: [{ language: 'desc' }],
    });
    return siblings;
  }

  // ── Get one post by slug — public ──────────────────────────────────────────
  async findBySlug(slug: string) {
    const post = await this.prisma.post.findUnique({
      where: { slug },
      include: { tags: true },
    });

    if (
      !post ||
      !PUBLIC_STATUSES.includes(post.status as PostStatus)
    ) {
      throw new ResourceNotFoundException('Post', slug);
    }

    const [seriesContext, translations] = await Promise.all([
      this.resolveSeriesContext(post),
      this.findTranslationLinks(post, PUBLIC_STATUSES),
    ]);

    return ResponseHelper.success({
      ...this.attachReadTime(post),
      series: seriesContext,
      translations,
    });
  }

  // ── Get one post by slug — admin (semua status) ────────────────────────────
  async findBySlugAdmin(slug: string) {
    const post = await this.prisma.post.findUnique({
      where: { slug },
      include: { tags: true },
    });

    if (!post) throw new ResourceNotFoundException('Post', slug);

    const [seriesContext, translations] = await Promise.all([
      this.resolveSeriesContext(post),
      this.findTranslationLinks(post, null),
    ]);

    return ResponseHelper.success({
      ...this.attachReadTime(post),
      series: seriesContext,
      translations,
    });
  }

  // ── Update post (admin) ────────────────────────────────────────────────────
  async update(slug: string, dto: UpdatePostDto) {
    const existing = await this.prisma.post.findUnique({ where: { slug } });
    if (!existing) throw new ResourceNotFoundException('Post', slug);

    // Kalau slug diubah, pastikan slug baru belum dipakai
    if (dto.slug && dto.slug !== slug) {
      const slugTaken = await this.prisma.post.findUnique({
        where: { slug: dto.slug },
      });
      if (slugTaken) throw new ResourceAlreadyExistsException('Post', 'slug');
    }

    // Set publishedAt saat pertama kali artikel dipublikasikan
    const isBeingPublished =
      dto.status &&
      ([PostStatus.ACTIVE, PostStatus.ONGOING] as PostStatus[]).includes(dto.status as PostStatus) &&
      !([PostStatus.ACTIVE, PostStatus.ONGOING] as PostStatus[]).includes(existing.status as PostStatus);

    // language & translationGroupId tidak bisa diubah lewat PATCH —
    // versi bahasa dibuat lewat POST dengan translationGroupId.
    const updated = await this.prisma.post.update({
      where: { slug },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.slug !== undefined && { slug: dto.slug }),
        ...(dto.excerpt !== undefined && { excerpt: dto.excerpt }),
        ...(dto.content !== undefined && { content: dto.content }),
        ...(dto.coverImage !== undefined && { coverImage: dto.coverImage }),
        ...(dto.category !== undefined && { category: dto.category }),
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.featured !== undefined && { featured: dto.featured }),
        ...(dto.expectedDate !== undefined && { expectedDate: dto.expectedDate ? new Date(dto.expectedDate) : null }),
        ...(dto.resources !== undefined && { resources: dto.resources as any[] }),
        ...(isBeingPublished && { publishedAt: new Date() }),
        ...(dto.tagSlugs !== undefined && {
          tags: {
            set: [],
            connectOrCreate: dto.tagSlugs.map((s) => ({
              where: { slug: s },
              create: { slug: s, label: s },
            })),
          },
        }),
      },
      include: { tags: true },
    });

    this.logger.log(`Post updated: ${updated.slug}`);
    // Kirim slug lama (existing.slug) agar cache halaman detail lama juga di-invalidate
    // kalau slug diubah. Kalau slug sama, oldSlug diabaikan di route handler.
    void this.triggerBlogRevalidation('post.updated', updated.slug, existing.slug);
    return ResponseHelper.success(
      this.attachReadTime(updated),
      'Post updated successfully',
    );
  }

  // ── Delete post (admin) ────────────────────────────────────────────────────
  async delete(slug: string) {
    const existing = await this.prisma.post.findUnique({ where: { slug } });
    if (!existing) throw new ResourceNotFoundException('Post', slug);

    await this.prisma.post.delete({ where: { slug } });

    this.logger.log(`Post deleted: ${slug}`);
    void this.triggerBlogRevalidation('post.deleted', slug);
    return ResponseHelper.success(null, 'Post deleted successfully');
  }

  // ── Fork post — buat versi bahasa baru dari artikel yang ada (admin) ─────────
  async forkPost(slug: string, dto: ForkPostDto) {
    const source = await this.prisma.post.findUnique({
      where: { slug },
      include: { tags: true },
    });
    if (!source) throw new ResourceNotFoundException('Post', slug);

    const existing = await this.prisma.post.findFirst({
      where: {
        translationGroupId: source.translationGroupId,
        language: dto.targetLanguage,
      },
      select: { id: true },
    });
    if (existing) {
      throw new ResourceAlreadyExistsException('Post translation', dto.targetLanguage);
    }

    const baseSlug = generateSlug(source.title, dto.targetLanguage);
    const newSlug = await deduplicateSlug(baseSlug, (candidate) =>
      this.prisma.post.findUnique({ where: { slug: candidate }, select: { id: true } }).then(Boolean),
    );

    const forked = await this.prisma.$transaction(async (tx) => {
      return tx.post.create({
        data: {
          title: source.title,
          slug: newSlug,
          excerpt: source.excerpt,
          content: source.content,
          coverImage: source.coverImage,
          category: source.category,
          status: PostStatus.DRAFT,
          featured: source.featured,
          language: dto.targetLanguage,
          translationGroupId: source.translationGroupId,
          resources: source.resources as any[],
          tags: source.tags.length
            ? {
                connect: source.tags.map((t) => ({ id: t.id })),
              }
            : undefined,
        },
        include: { tags: true },
      });
    });

    this.logger.log(`Post forked: ${source.slug} → ${forked.slug} [${forked.language}]`);
    void this.triggerBlogRevalidation('post.created', forked.slug);
    return ResponseHelper.created(
      this.attachReadTime(forked),
      'Post forked successfully',
    );
  }

  // ── Get stats (admin) ──────────────────────────────────────────────────────
  async getStats() {
    const [totalRecords, groupRows, byStatus, byCategory, byLanguage] = await Promise.all([
      this.prisma.post.count(),
      this.prisma.post.findMany({
        select: { translationGroupId: true },
        distinct: ['translationGroupId'],
      }),
      this.prisma.post.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
      this.prisma.post.groupBy({
        by: ['category'],
        _count: { category: true },
      }),
      this.prisma.post.groupBy({
        by: ['language'],
        _count: { language: true },
      }),
    ]);

    return ResponseHelper.success({
      total: groupRows.length,
      totalRecords,
      byStatus: Object.fromEntries(
        byStatus.map((s) => [s.status.toLowerCase(), s._count.status]),
      ),
      byCategory: Object.fromEntries(
        byCategory.map((c) => [c.category.toLowerCase(), c._count.category]),
      ),
      byLanguage: Object.fromEntries(
        byLanguage.map((l) => [l.language.toLowerCase(), l._count.language]),
      ),
    });
  }
}
