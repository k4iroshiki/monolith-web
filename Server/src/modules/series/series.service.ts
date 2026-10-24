// =============================================================================
// KairoshiPortfolio — Series Service
// =============================================================================

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PostStatus, Prisma } from '@prisma/client';
import { PrismaService } from '@/config/database';
import {
  ResourceAlreadyExistsException,
  ResourceNotFoundException,
} from '@/common/exceptions';
import { ResponseHelper } from '@/common/response';
import { CreateSeriesDto } from './dto/create-series.dto';
import { UpdateSeriesDto } from './dto/update-series.dto';
import { SeriesQueryDto } from './dto/series-query.dto';
import { ReorderSeriesDto } from './dto/reorder-series.dto';

@Injectable()
export class SeriesService {
  private readonly logger = new Logger(SeriesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  // ── Blog revalidation webhook ──────────────────────────────────────────────
  private async triggerBlogRevalidation(
    event: 'series.created' | 'series.updated' | 'series.deleted',
    slug?: string,
  ): Promise<void> {
    const revalidateUrl = this.configService.get<string>('blog.revalidateUrl');
    const revalidateSecret = this.configService.get<string>('blog.revalidateSecret');

    if (!revalidateUrl || !revalidateSecret) {
      return;
    }

    try {
      const res = await fetch(revalidateUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret: revalidateSecret, event, slug }),
        signal: AbortSignal.timeout(5000),
      });

      if (!res.ok) {
        this.logger.warn(`Blog revalidation failed: HTTP ${res.status} for event=${event} slug=${slug}`);
      } else {
        this.logger.log(`Blog revalidated: event=${event} slug=${slug ?? 'n/a'}`);
      }
    } catch (err) {
      this.logger.warn(`Blog revalidation error: ${String(err)}`);
    }
  }

  // ── 1. List Public Series (Blog) ───────────────────────────────────────────
  async findAllPublic(query: SeriesQueryDto & { page: number; limit: number; search: string; sortBy: string; sortOrder: 'asc' | 'desc' }) {
    const { page, limit, sortBy, sortOrder, category, featured, search } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.SeriesWhereInput = {
      status: {
        in: [PostStatus.ACTIVE, PostStatus.ONGOING, PostStatus.RESOLVED],
      },
    };

    if (category) where.category = category;
    if (featured !== undefined) where.featured = featured;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.series.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy || 'createdAt']: sortOrder || 'desc' },
        include: {
          _count: {
            select: { posts: true },
          },
        },
      }),
      this.prisma.series.count({ where }),
    ]);

    const formatted = items.map((s) => ({
      ...s,
      totalPosts: s._count.posts,
    }));

    const meta = ResponseHelper.buildPaginationMeta(total, page, limit);
    return ResponseHelper.paginated(formatted, meta);
  }

  // ── 2. Get Public Series Detail by Slug ────────────────────────────────────
  async findBySlug(slug: string) {
    const series = await this.prisma.series.findUnique({
      where: { slug },
      include: {
        posts: {
          orderBy: { order: 'asc' },
          include: {
            post: {
              select: {
                id: true,
                title: true,
                slug: true,
                excerpt: true,
                coverImage: true,
                category: true,
                status: true,
                publishedAt: true,
                createdAt: true,
              },
            },
          },
        },
      },
    });

    if (
      !series ||
      ![PostStatus.ACTIVE, PostStatus.ONGOING, PostStatus.RESOLVED].includes(series.status as any)
    ) {
      throw new ResourceNotFoundException('Series', slug);
    }

    // Format output playlist
    const parts = series.posts.map((sp) => ({
      order: sp.order,
      post: sp.post,
    }));

    return ResponseHelper.success({
      ...series,
      totalParts: parts.length,
      parts,
    });
  }

  // ── 3. List Admin Series ───────────────────────────────────────────────────
  async findAllAdmin(query: SeriesQueryDto & { page: number; limit: number; search: string; sortBy: string; sortOrder: 'asc' | 'desc' }) {
    const { page, limit, sortBy, sortOrder, category, status, featured, search } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.SeriesWhereInput = {};

    if (status) where.status = status;
    if (category) where.category = category;
    if (featured !== undefined) where.featured = featured;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.series.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy || 'createdAt']: sortOrder || 'desc' },
        include: {
          _count: {
            select: { posts: true },
          },
        },
      }),
      this.prisma.series.count({ where }),
    ]);

    const formatted = items.map((s) => ({
      ...s,
      totalPosts: s._count.posts,
    }));

    const meta = ResponseHelper.buildPaginationMeta(total, page, limit);
    return ResponseHelper.paginated(formatted, meta);
  }

  // ── 4. Get Admin Series Detail by ID ───────────────────────────────────────
  async findByIdAdmin(id: string) {
    const series = await this.prisma.series.findUnique({
      where: { id },
      include: {
        posts: {
          orderBy: { order: 'asc' },
          include: {
            post: true,
          },
        },
      },
    });

    if (!series) throw new ResourceNotFoundException('Series', id);

    return ResponseHelper.success(series);
  }

  // ── 5. Create Series (Admin) ───────────────────────────────────────────────
  async create(dto: CreateSeriesDto) {
    const existing = await this.prisma.series.findUnique({
      where: { slug: dto.slug },
    });
    if (existing) {
      throw new ResourceAlreadyExistsException('Series', 'slug');
    }

    const series = await this.prisma.series.create({
      data: {
        title: dto.title,
        slug: dto.slug,
        description: dto.description,
        coverImage: dto.coverImage,
        category: dto.category,
        status: dto.status ?? PostStatus.ACTIVE,
        featured: dto.featured ?? false,
        ...(dto.postIds?.length && {
          posts: {
            create: dto.postIds.map((postId, index) => ({
              postId,
              order: index + 1,
            })),
          },
        }),
      },
      include: {
        posts: {
          orderBy: { order: 'asc' },
          include: { post: true },
        },
      },
    });

    this.logger.log(`Series created: ${series.slug}`);
    void this.triggerBlogRevalidation('series.created', series.slug);

    return ResponseHelper.created(series, 'Series created successfully');
  }

  // ── 6. Update Series (Admin) ───────────────────────────────────────────────
  async update(id: string, dto: UpdateSeriesDto) {
    const existing = await this.prisma.series.findUnique({ where: { id } });
    if (!existing) throw new ResourceNotFoundException('Series', id);

    if (dto.slug && dto.slug !== existing.slug) {
      const slugTaken = await this.prisma.series.findUnique({
        where: { slug: dto.slug },
      });
      if (slugTaken) {
        throw new ResourceAlreadyExistsException('Series', 'slug');
      }
    }

    const updateData: Prisma.SeriesUpdateInput = {
      ...(dto.title && { title: dto.title }),
      ...(dto.slug && { slug: dto.slug }),
      ...(dto.description && { description: dto.description }),
      ...(dto.coverImage !== undefined && { coverImage: dto.coverImage }),
      ...(dto.category && { category: dto.category }),
      ...(dto.status && { status: dto.status }),
      ...(dto.featured !== undefined && { featured: dto.featured }),
    };

    // Jika postIds dikirim, ganti urutan/asosiasi posts
    if (dto.postIds !== undefined) {
      await this.prisma.seriesPost.deleteMany({
        where: { seriesId: id },
      });

      if (dto.postIds.length > 0) {
        await this.prisma.seriesPost.createMany({
          data: dto.postIds.map((postId, index) => ({
            seriesId: id,
            postId,
            order: index + 1,
          })),
        });
      }
    }

    const updated = await this.prisma.series.update({
      where: { id },
      data: updateData,
      include: {
        posts: {
          orderBy: { order: 'asc' },
          include: { post: true },
        },
      },
    });

    this.logger.log(`Series updated: ${updated.slug}`);
    void this.triggerBlogRevalidation('series.updated', updated.slug);

    return ResponseHelper.success(updated, 'Series updated successfully');
  }

  // ── 7. Reorder Series Posts (Admin) ────────────────────────────────────────
  async reorder(id: string, dto: ReorderSeriesDto) {
    const existing = await this.prisma.series.findUnique({ where: { id } });
    if (!existing) throw new ResourceNotFoundException('Series', id);

    // Jalankan dalam transaction agar constraint unique [seriesId, order] aman
    await this.prisma.$transaction(async (tx) => {
      // Step 1: Temporarily clear existing relations
      await tx.seriesPost.deleteMany({ where: { seriesId: id } });

      // Step 2: Re-insert with new orders
      await tx.seriesPost.createMany({
        data: dto.items.map((item) => ({
          seriesId: id,
          postId: item.postId,
          order: item.order,
        })),
      });
    });

    const refreshed = await this.prisma.series.findUnique({
      where: { id },
      include: {
        posts: {
          orderBy: { order: 'asc' },
          include: { post: true },
        },
      },
    });

    void this.triggerBlogRevalidation('series.updated', existing.slug);
    return ResponseHelper.success(refreshed, 'Series posts reordered successfully');
  }

  // ── 8. Delete Series (Admin) ───────────────────────────────────────────────
  async delete(id: string) {
    const existing = await this.prisma.series.findUnique({ where: { id } });
    if (!existing) throw new ResourceNotFoundException('Series', id);

    await this.prisma.series.delete({ where: { id } });

    this.logger.log(`Series deleted: ${existing.slug}`);
    void this.triggerBlogRevalidation('series.deleted', existing.slug);

    return ResponseHelper.success(null, 'Series deleted successfully');
  }
}
