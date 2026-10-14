// =============================================================================
// KairoshiPortfolio — Posts Service
// =============================================================================

import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/config/database';
import { ResponseHelper } from '@/common/response';
import { ResourceNotFoundException, ResourceAlreadyExistsException } from '@/common/exceptions';
import { PostStatus } from '@prisma/client';
import { CreatePostDto } from './dto/create-posts.dto';
import { UpdatePostDto } from './dto/update-posts.dto';
import { PostQueryDto } from './dto/post-query.dto';

// ── Read-time calculator ───────────────────────────────────────────────────────
const WORDS_PER_MINUTE = 200;

function calculateReadTime(content: string): string {
  const wordCount = content.trim().split(/\s+/).length;
  const minutes = Math.ceil(wordCount / WORDS_PER_MINUTE);
  return `${minutes} min read`;
}

// ── Service ───────────────────────────────────────────────────────────────────
@Injectable()
export class PostsService {
  private readonly logger = new Logger(PostsService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ── Create post (admin) ────────────────────────────────────────────────────
  async create(dto: CreatePostDto) {
    const existing = await this.prisma.post.findUnique({
      where: { slug: dto.slug },
    });
    if (existing) throw new ResourceAlreadyExistsException('Post', 'slug');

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
        references: (dto.references as any[]) ?? [],
        relatedWork: (dto.relatedWork as any[]) ?? [],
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

    this.logger.log(`Post created: ${post.slug}`);
    return ResponseHelper.created(
      this.attachReadTime(post),
      'Post created successfully',
    );
  }

  // ── Get all posts — public (hanya ACTIVE/ONGOING/RESOLVED) ────────────────
  async findAllPublic(query: PostQueryDto & Required<{ page: number; limit: number; search: string; sortBy: string; sortOrder: 'asc' | 'desc' }>) {
    const { page, limit, sortBy, sortOrder, category, tags, featured, search } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      status: {
        in: [PostStatus.ACTIVE, PostStatus.ONGOING, PostStatus.RESOLVED],
      },
    };

    if (category) where.category = category;
    if (featured !== undefined) where.featured = featured;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (tags?.length) {
      where.tags = { some: { slug: { in: tags } } };
    }

    const [data, total] = await Promise.all([
      this.prisma.post.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: { tags: true },
      }),
      this.prisma.post.count({ where }),
    ]);

    const meta = ResponseHelper.buildPaginationMeta(total, page, limit);
    return ResponseHelper.paginated(data.map(this.attachReadTime), meta);
  }

  // ── Get all posts — admin (semua status) ──────────────────────────────────
  async findAllAdmin(query: PostQueryDto & Required<{ page: number; limit: number; search: string; sortBy: string; sortOrder: 'asc' | 'desc' }>) {
    const { page, limit, sortBy, sortOrder, category, status, tags, featured, search } = query;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (category) where.category = category;
    if (status) where.status = status;
    if (featured !== undefined) where.featured = featured;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (tags?.length) {
      where.tags = { some: { slug: { in: tags } } };
    }

    const [data, total] = await Promise.all([
      this.prisma.post.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: { tags: true },
      }),
      this.prisma.post.count({ where }),
    ]);

    const meta = ResponseHelper.buildPaginationMeta(total, page, limit);
    return ResponseHelper.paginated(data.map(this.attachReadTime), meta);
  }

  // ── Get one post by slug — public ──────────────────────────────────────────
  async findBySlug(slug: string) {
    const post = await this.prisma.post.findUnique({
      where: { slug },
      include: { tags: true },
    });

    if (
      !post ||
      ![PostStatus.ACTIVE, PostStatus.ONGOING, PostStatus.RESOLVED].includes(post.status as any)
    ) {
      throw new ResourceNotFoundException('Post', slug);
    }

    return ResponseHelper.success(this.attachReadTime(post));
  }

  // ── Get one post by slug — admin (semua status) ────────────────────────────
  async findBySlugAdmin(slug: string) {
    const post = await this.prisma.post.findUnique({
      where: { slug },
      include: { tags: true },
    });

    if (!post) throw new ResourceNotFoundException('Post', slug);
    return ResponseHelper.success(this.attachReadTime(post));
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
      [PostStatus.ACTIVE, PostStatus.ONGOING].includes(dto.status as any) &&
      ![PostStatus.ACTIVE, PostStatus.ONGOING].includes(existing.status as any);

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
        ...(dto.references !== undefined && { references: dto.references as any[] }),
        ...(dto.relatedWork !== undefined && { relatedWork: dto.relatedWork as any[] }),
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
    return ResponseHelper.success(null, 'Post deleted successfully');
  }

  // ── Get stats (admin) ──────────────────────────────────────────────────────
  async getStats() {
    const [total, byStatus, byCategory] = await Promise.all([
      this.prisma.post.count(),
      this.prisma.post.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
      this.prisma.post.groupBy({
        by: ['category'],
        _count: { category: true },
      }),
    ]);

    return ResponseHelper.success({
      total,
      byStatus: Object.fromEntries(
        byStatus.map((s) => [s.status.toLowerCase(), s._count.status]),
      ),
      byCategory: Object.fromEntries(
        byCategory.map((c) => [c.category.toLowerCase(), c._count.category]),
      ),
    });
  }

  // ── Helper: inject readTime ke response ───────────────────────────────────
  private attachReadTime<T extends { content: string }>(post: T): T & { readTime: string } {
    return { ...post, readTime: calculateReadTime(post.content) };
  }
}
