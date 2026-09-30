// =============================================================================
// KairoshiPortfolio — Post Query DTO
// =============================================================================

import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { PostCategory, PostStatus } from '@prisma/client';
import { PaginationQuery } from '@/common/interfaces';

export class PostQueryDto implements PaginationQuery {
  // ── Pagination fields (dari PaginationPipe) ───────────────────────────────

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  sortBy?: string;

  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';

  // ── Post-specific filters ─────────────────────────────────────────────────

  @ApiPropertyOptional({
    description: 'Filter by category',
    enum: PostCategory,
  })
  @IsOptional()
  @IsEnum(PostCategory)
  category?: PostCategory;

  @ApiPropertyOptional({
    description: 'Filter by status (admin only)',
    enum: PostStatus,
  })
  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  @ApiPropertyOptional({
    description: 'Filter by one or more tag slugs (comma-separated)',
    example: 'nextjs,monorepo',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',').map((v: string) => v.trim()) : value,
  )
  tags?: string[];

  @ApiPropertyOptional({
    description: 'Show only featured articles',
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  featured?: boolean;
}
