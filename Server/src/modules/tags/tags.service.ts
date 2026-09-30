// =============================================================================
// KairoshiPortfolio — Tags Service
// =============================================================================

import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/config/database';
import { ResponseHelper } from '@/common/response';
import { ResourceNotFoundException, ResourceAlreadyExistsException } from '@/common/exceptions';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTagDto {
  @ApiProperty({ example: 'nextjs', description: 'URL-friendly slug (lowercase, hyphens only)' })
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'Slug must be lowercase letters, numbers, and hyphens only',
  })
  slug: string;

  @ApiProperty({ example: 'Next.js', description: 'Display label' })
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  label: string;
}

@Injectable()
export class TagsService {
  private readonly logger = new Logger(TagsService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ── Get all tags — public (dengan post count) ──────────────────────────────
  async findAll() {
    const tags = await this.prisma.tag.findMany({
      include: { _count: { select: { posts: true } } },
      orderBy: { label: 'asc' },
    });

    const data = tags.map((tag) => ({
      id: tag.id,
      slug: tag.slug,
      label: tag.label,
      count: tag._count.posts,
    }));

    return ResponseHelper.success(data);
  }

  // ── Create tag (admin) ─────────────────────────────────────────────────────
  async create(dto: CreateTagDto) {
    const existing = await this.prisma.tag.findUnique({
      where: { slug: dto.slug },
    });
    if (existing) throw new ResourceAlreadyExistsException('Tag', 'slug');

    const tag = await this.prisma.tag.create({
      data: { slug: dto.slug, label: dto.label },
    });

    this.logger.log(`Tag created: ${tag.slug}`);
    return ResponseHelper.created(tag, 'Tag created successfully');
  }

  // ── Update tag (admin) ─────────────────────────────────────────────────────
  async update(slug: string, dto: Partial<CreateTagDto>) {
    const existing = await this.prisma.tag.findUnique({ where: { slug } });
    if (!existing) throw new ResourceNotFoundException('Tag', slug);

    if (dto.slug && dto.slug !== slug) {
      const slugTaken = await this.prisma.tag.findUnique({ where: { slug: dto.slug } });
      if (slugTaken) throw new ResourceAlreadyExistsException('Tag', 'slug');
    }

    const updated = await this.prisma.tag.update({
      where: { slug },
      data: {
        ...(dto.slug !== undefined && { slug: dto.slug }),
        ...(dto.label !== undefined && { label: dto.label }),
      },
    });

    return ResponseHelper.success(updated, 'Tag updated successfully');
  }

  // ── Delete tag (admin) ─────────────────────────────────────────────────────
  async delete(slug: string) {
    const existing = await this.prisma.tag.findUnique({ where: { slug } });
    if (!existing) throw new ResourceNotFoundException('Tag', slug);

    await this.prisma.tag.delete({ where: { slug } });

    this.logger.log(`Tag deleted: ${slug}`);
    return ResponseHelper.success(null, 'Tag deleted successfully');
  }
}
