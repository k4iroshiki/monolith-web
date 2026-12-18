// =============================================================================
// KairoshiPortfolio — Projects Service
// =============================================================================

import { Inject, Injectable, Logger } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { ProjectStatus } from '@prisma/client';
import slugify from 'slugify';

import { PrismaService } from '@/config/database';
import { ResponseHelper } from '@/common/response';
import { ResourceNotFoundException } from '@/common/exceptions';
import { CACHE_KEYS, CACHE_TTL } from '@/common/constants';
import { PaginationQuery } from '@/common/interfaces';
import { CloudinaryService } from '../upload/upload.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectQueryDto } from './dto/project-query.dto';

@Injectable()
export class ProjectsService {
  private readonly logger = new Logger(ProjectsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {}

  // ── Helpers ────────────────────────────────────────────────────────────────

  /**
   * Generate a unique slug from a title.
   * If the base slug already exists, appends "-2", "-3", etc.
   */
  private async generateUniqueSlug(
    title: string,
    excludeId?: string,
  ): Promise<string> {
    const base = slugify(title, { lower: true, strict: true });
    let candidate = base;
    let counter = 2;

    while (true) {
      const existing = await this.prisma.project.findUnique({
        where: { slug: candidate },
        select: { id: true },
      });

      if (!existing || existing.id === excludeId) {
        return candidate;
      }

      candidate = `${base}-${counter}`;
      counter++;
    }
  }

  /** Invalidate all list-level project caches */
  private async invalidateListCaches(): Promise<void> {
    await this.cacheManager.del(CACHE_KEYS.PROJECTS);
  }

  /** Invalidate a single project's slug cache */
  private async invalidateSlugCache(slug: string): Promise<void> {
    await this.cacheManager.del(CACHE_KEYS.PROJECT_SLUG(slug));
  }

  // ── Public Methods ─────────────────────────────────────────────────────────

  /**
   * Create a new project (admin only).
   * Auto-generates slug from title; sets publishedAt if status is PUBLISHED.
   */
  async create(dto: CreateProjectDto) {
    const slug = await this.generateUniqueSlug(dto.title);

    const project = await this.prisma.project.create({
      data: {
        title: dto.title,
        slug,
        description: dto.description,
        content: dto.content,
        thumbnail: dto.thumbnail,
        images: dto.images ?? [],
        techStack: dto.techStack,
        demoUrl: dto.demoUrl,
        repoUrl: dto.repoUrl,
        featured: dto.featured ?? false,
        order: dto.order ?? 0,
        status: dto.status ?? ProjectStatus.DRAFT,
        publishedAt:
          dto.status === ProjectStatus.PUBLISHED ? new Date() : undefined,
      },
    });

    await this.invalidateListCaches();

    this.logger.log(`Created project: ${project.slug}`);
    return ResponseHelper.created(project);
  }

  /**
   * Retrieve published projects (public, paginated, cached 5 min).
   */
  async findAll(query: Required<PaginationQuery> & ProjectQueryDto) {
    const cacheKey = `${CACHE_KEYS.PROJECTS}:${JSON.stringify(query)}`;
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) return cached;

    const { page, limit, search, sortBy, sortOrder, featured } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      status: ProjectStatus.PUBLISHED,
    };

    if (featured !== undefined) {
      where.featured = featured;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      this.prisma.project.count({ where }),
    ]);

    const meta = ResponseHelper.buildPaginationMeta(total, page, limit);
    const result = ResponseHelper.paginated(data, meta);

    await this.cacheManager.set(cacheKey, result, CACHE_TTL.MEDIUM);
    return result;
  }

  /**
   * Retrieve all projects for admin (paginated, no status filter).
   */
  async findAllAdmin(query: Required<PaginationQuery> & ProjectQueryDto) {
    const { page, limit, search, sortBy, sortOrder, status, featured } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (featured !== undefined) {
      where.featured = featured;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      this.prisma.project.count({ where }),
    ]);

    const meta = ResponseHelper.buildPaginationMeta(total, page, limit);
    return ResponseHelper.paginated(data, meta);
  }

  /**
   * Get a single published project by slug (cached 10 min).
   */
  async findOne(slug: string) {
    const cacheKey = CACHE_KEYS.PROJECT_SLUG(slug);
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) return cached;

    const project = await this.prisma.project.findFirst({
      where: { slug, status: ProjectStatus.PUBLISHED },
    });

    if (!project) {
      throw new ResourceNotFoundException('Project', slug);
    }

    const result = ResponseHelper.success(project);
    await this.cacheManager.set(cacheKey, result, CACHE_TTL.MEDIUM * 2); // 10 min
    return result;
  }

  /**
   * Get a single project by ID for admin (any status).
   */
  async findOneAdmin(id: string) {
    const project = await this.prisma.project.findUnique({ where: { id } });

    if (!project) {
      throw new ResourceNotFoundException('Project', id);
    }

    return ResponseHelper.success(project);
  }

  /**
   * Update a project by ID.
   * If title changes, regenerate slug. Invalidates cache.
   */
  async update(id: string, dto: UpdateProjectDto) {
    const existing = await this.prisma.project.findUnique({ where: { id } });

    if (!existing) {
      throw new ResourceNotFoundException('Project', id);
    }

    let newSlug = existing.slug;

    // Regenerate slug if a custom slug is provided
    if (dto.slug && dto.slug !== existing.slug) {
      newSlug = dto.slug;
    } else if (dto.title && dto.title !== existing.title) {
      // Regenerate slug from new title
      newSlug = await this.generateUniqueSlug(dto.title, id);
    }

    // Determine publishedAt
    let publishedAt = existing.publishedAt;
    if (
      dto.status === ProjectStatus.PUBLISHED &&
      existing.status !== ProjectStatus.PUBLISHED
    ) {
      publishedAt = new Date();
    }

    const updated = await this.prisma.project.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        slug: newSlug,
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.content !== undefined && { content: dto.content }),
        ...(dto.thumbnail !== undefined && { thumbnail: dto.thumbnail }),
        ...(dto.images !== undefined && { images: dto.images }),
        ...(dto.techStack !== undefined && { techStack: dto.techStack }),
        ...(dto.demoUrl !== undefined && { demoUrl: dto.demoUrl }),
        ...(dto.repoUrl !== undefined && { repoUrl: dto.repoUrl }),
        ...(dto.featured !== undefined && { featured: dto.featured }),
        ...(dto.order !== undefined && { order: dto.order }),
        ...(dto.status !== undefined && { status: dto.status }),
        publishedAt,
      },
    });

    // Invalidate caches
    await this.invalidateListCaches();
    await this.invalidateSlugCache(existing.slug);
    if (newSlug !== existing.slug) {
      await this.invalidateSlugCache(newSlug);
    }

    this.logger.log(`Updated project: ${updated.slug}`);
    return ResponseHelper.success(updated);
  }

  /**
   * Delete a project by ID.
   * Also removes all associated images from Cloudinary.
   */
  async delete(id: string) {
    const project = await this.prisma.project.findUnique({ where: { id } });

    if (!project) {
      throw new ResourceNotFoundException('Project', id);
    }

    // Delete images from Cloudinary
    const imageUrls = [
      ...(project.thumbnail ? [project.thumbnail] : []),
      ...project.images,
    ];

    await Promise.allSettled(
      imageUrls.map(async (url) => {
        const publicId = this.cloudinaryService.extractPublicId(url);
        if (publicId) {
          await this.cloudinaryService.deleteImage(publicId);
        }
      }),
    );

    await this.prisma.project.delete({ where: { id } });

    // Invalidate caches
    await this.invalidateListCaches();
    await this.invalidateSlugCache(project.slug);

    this.logger.log(`Deleted project: ${project.slug}`);
    return ResponseHelper.success({ id }, 'Project deleted successfully');
  }

  /**
   * Batch update the display order of projects.
   */
  async reorder(items: { id: string; order: number }[]) {
    await Promise.all(
      items.map((item) =>
        this.prisma.project.update({
          where: { id: item.id },
          data: { order: item.order },
        }),
      ),
    );

    await this.invalidateListCaches();

    return ResponseHelper.success(
      { updated: items.length },
      'Projects reordered successfully',
    );
  }

  /**
   * Toggle the featured status of a project.
   */
  async toggleFeatured(id: string) {
    const project = await this.prisma.project.findUnique({ where: { id } });

    if (!project) {
      throw new ResourceNotFoundException('Project', id);
    }

    const updated = await this.prisma.project.update({
      where: { id },
      data: { featured: !project.featured },
    });

    // Invalidate caches
    await this.invalidateListCaches();
    await this.invalidateSlugCache(project.slug);

    return ResponseHelper.success(updated);
  }

  // ── Get stats (admin) ──────────────────────────────────────────────────────
  async getStats() {
    const [total, byStatus, featured] = await Promise.all([
      this.prisma.project.count(),
      this.prisma.project.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
      this.prisma.project.count({ where: { featured: true } }),
    ]);

    return ResponseHelper.success({
      total,
      byStatus: Object.fromEntries(
        byStatus.map((s) => [s.status.toLowerCase(), s._count.status]),
      ),
      featured,
    });
  }
}
