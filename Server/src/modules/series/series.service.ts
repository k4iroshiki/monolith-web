// =============================================================================
// KairoshiPortfolio — Series Service
// =============================================================================
// Keanggotaan series dihitung per translationGroupId: satu bagian = satu grup
// terjemahan (versi ID & EN dari artikel yang sama berbagi order yang sama).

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

const LANGUAGE_RANK: Record<string, number> = { ID: 0, EN: 1 };

type SeriesPostRow = Prisma.SeriesPostGetPayload<{ include: { post: true } }>;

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

  // ── Helpers ─────────────────────────────────────────────────────────────────

  private async groupCountMap(seriesIds: string[]): Promise<Map<string, number>> {
    if (seriesIds.length === 0) return new Map();
    const rows = await this.prisma.seriesPost.findMany({
      where: { seriesId: { in: seriesIds } },
      select: { seriesId: true, translationGroupId: true },
      distinct: ['seriesId', 'translationGroupId'],
    });
    const map = new Map<string, number>();
    for (const row of rows) {
      map.set(row.seriesId, (map.get(row.seriesId) ?? 0) + 1);
    }
    return map;
  }

  /**
   * Bangun baris SeriesPost dari daftar postId (record bahasa mana pun).
   * Setiap grup terjemahan menempati satu order berurutan; seluruh record
   * bahasa dalam grup dilampirkan dengan order yang sama.
   */
  private async buildPartRows(seriesId: string, postIds: string[]) {
    if (postIds.length === 0) return [];

    const posts = await this.prisma.post.findMany({
      where: { id: { in: postIds } },
      select: { id: true, translationGroupId: true },
    });
    const byId = new Map(posts.map((p) => [p.id, p]));

    const groups: string[] = [];
    const seen = new Set<string>();
    for (const postId of postIds) {
      const post = byId.get(postId);
      if (!post) throw new ResourceNotFoundException('Post', postId);
      if (!seen.has(post.translationGroupId)) {
        seen.add(post.translationGroupId);
        groups.push(post.translationGroupId);
      }
    }

    const groupPosts = await this.prisma.post.findMany({
      where: { translationGroupId: { in: groups } },
      select: { id: true, translationGroupId: true },
    });

    return groupPosts.map((p) => ({
      seriesId,
      postId: p.id,
      translationGroupId: p.translationGroupId,
      order: groups.indexOf(p.translationGroupId) + 1,
    }));
  }

  private primaryRow(rows: SeriesPostRow[]): SeriesPostRow {
    const published = rows.find((r) =>
      ([PostStatus.ACTIVE, PostStatus.ONGOING, PostStatus.RESOLVED] as PostStatus[]).includes(r.post.status as PostStatus),
    );
    const pool = published ? [published] : rows;
    return [...pool].sort(
      (a, b) =>
        (LANGUAGE_RANK[a.post.language] ?? 9) - (LANGUAGE_RANK[b.post.language] ?? 9),
    )[0];
  }

  /** Susun parts per translationGroupId; tiap part membawa translations[] tiap bahasa. */
  private buildParts(rows: SeriesPostRow[]) {
    const groupMap = new Map<string, { order: number; rows: SeriesPostRow[] }>();
    for (const row of rows) {
      const entry = groupMap.get(row.translationGroupId) ?? {
        order: row.order,
        rows: [],
      };
      entry.rows.push(row);
      groupMap.set(row.translationGroupId, entry);
    }

    const groups = [...groupMap.entries()].sort((a, b) => a[1].order - b[1].order);

    return groups.map(([groupId, entry]) => {
      const primary = this.primaryRow(entry.rows);
      const lite = (row: SeriesPostRow) => ({
        language: row.post.language,
        translationGroupId: row.post.translationGroupId,
        id: row.post.id,
        title: row.post.title,
        slug: row.post.slug,
        excerpt: row.post.excerpt,
        coverImage: row.post.coverImage,
        category: row.post.category,
        status: row.post.status,
        publishedAt: row.post.publishedAt,
        createdAt: row.post.createdAt,
      });
      void groupId;
      return {
        order: entry.order,
        groupId,
        post: lite(primary),
        translations: entry.rows
          .slice()
          .sort(
            (a, b) =>
              (LANGUAGE_RANK[a.post.language] ?? 9) -
              (LANGUAGE_RANK[b.post.language] ?? 9),
          )
          .map((row) => lite(row)),
      };
    });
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

    const groupCounts = await this.groupCountMap(items.map((s) => s.id));
    const formatted = items.map((s) => ({
      ...s,
      totalPosts: groupCounts.get(s.id) ?? 0,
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
            post: true,
          },
        },
      },
    });

    if (
      !series ||
      !([PostStatus.ACTIVE, PostStatus.ONGOING, PostStatus.RESOLVED] as PostStatus[]).includes(series.status as PostStatus)
    ) {
      throw new ResourceNotFoundException('Series', slug);
    }

    const parts = this.buildParts(series.posts);
    const { posts, ...rest } = series;

    return ResponseHelper.success({
      ...rest,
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

    const groupCounts = await this.groupCountMap(items.map((s) => s.id));
    const formatted = items.map((s) => ({
      ...s,
      totalPosts: groupCounts.get(s.id) ?? 0,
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

    // Playlist admin ditampilkan satu baris per grup (representatif bahasa ID)
    // agar UI tidak menduplikasi bagian saat versi EN juga terlampir.
    const parts = this.buildParts(series.posts);
    const representativeRows = parts
      .map((part) => {
        const primary = series.posts.find(
          (sp) => sp.post.id === part.post.id,
        );
        return primary;
      })
      .filter((row): row is SeriesPostRow => Boolean(row));

    const { posts, ...rest } = series;

    return ResponseHelper.success({
      ...rest,
      posts: representativeRows,
      totalParts: parts.length,
    });
  }

  // ── 5. Create Series (Admin) ───────────────────────────────────────────────
  async create(dto: CreateSeriesDto) {
    const existing = await this.prisma.series.findUnique({
      where: { slug: dto.slug },
    });
    if (existing) {
      throw new ResourceAlreadyExistsException('Series', 'slug');
    }

    const partRows = await this.buildPartRows('', dto.postIds ?? []);

    const series = await this.prisma.$transaction(async (tx) => {
      const created = await tx.series.create({
        data: {
          title: dto.title,
          slug: dto.slug,
          description: dto.description,
          coverImage: dto.coverImage,
          category: dto.category,
          status: dto.status ?? PostStatus.ACTIVE,
          featured: dto.featured ?? false,
        },
      });

      if (partRows.length > 0) {
        await tx.seriesPost.createMany({
          data: partRows.map((row) => ({ ...row, seriesId: created.id })),
        });
      }

      return tx.series.findUnique({
        where: { id: created.id },
        include: {
          posts: {
            orderBy: { order: 'asc' },
            include: { post: true },
          },
        },
      });
    });

    this.logger.log(`Series created: ${series?.slug}`);
    void this.triggerBlogRevalidation('series.created', series?.slug);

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

    const updated = await this.prisma.$transaction(async (tx) => {
      // Jika postIds dikirim, ganti seluruh asosiasi parts (level grup bahasa)
      if (dto.postIds !== undefined) {
        await tx.seriesPost.deleteMany({ where: { seriesId: id } });
        const rows = await this.buildPartRowsTx(tx, id, dto.postIds);
        if (rows.length > 0) {
          await tx.seriesPost.createMany({ data: rows });
        }
      }

      return tx.series.update({
        where: { id },
        data: updateData,
        include: {
          posts: {
            orderBy: { order: 'asc' },
            include: { post: true },
          },
        },
      });
    });

    this.logger.log(`Series updated: ${updated.slug}`);
    void this.triggerBlogRevalidation('series.updated', updated.slug);

    return ResponseHelper.success(updated, 'Series updated successfully');
  }

  private async buildPartRowsTx(
    tx: Prisma.TransactionClient,
    seriesId: string,
    postIds: string[],
  ) {
    if (postIds.length === 0) return [];

    const posts = await tx.post.findMany({
      where: { id: { in: postIds } },
      select: { id: true, translationGroupId: true },
    });
    const byId = new Map(posts.map((p) => [p.id, p]));

    const groups: string[] = [];
    const seen = new Set<string>();
    for (const postId of postIds) {
      const post = byId.get(postId);
      if (!post) throw new ResourceNotFoundException('Post', postId);
      if (!seen.has(post.translationGroupId)) {
        seen.add(post.translationGroupId);
        groups.push(post.translationGroupId);
      }
    }

    const groupPosts = await tx.post.findMany({
      where: { translationGroupId: { in: groups } },
      select: { id: true, translationGroupId: true },
    });

    return groupPosts.map((p) => ({
      seriesId,
      postId: p.id,
      translationGroupId: p.translationGroupId,
      order: groups.indexOf(p.translationGroupId) + 1,
    }));
  }

  // ── 7. Reorder Series Posts (Admin) ────────────────────────────────────────
  async reorder(id: string, dto: ReorderSeriesDto) {
    const existing = await this.prisma.series.findUnique({ where: { id } });
    if (!existing) throw new ResourceNotFoundException('Series', id);

    // Order dijamin berurutan tanpa celah/duplikat: indeks urutan item menentukan order.
    const refreshed = await this.prisma.$transaction(async (tx) => {
      await tx.seriesPost.deleteMany({ where: { seriesId: id } });

      const rows = await this.buildPartRowsTx(
        tx,
        id,
        dto.items.map((item) => item.postId),
      );
      if (rows.length > 0) {
        await tx.seriesPost.createMany({ data: rows });
      }

      return tx.series.findUnique({
        where: { id },
        include: {
          posts: {
            orderBy: { order: 'asc' },
            include: { post: true },
          },
        },
      });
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
