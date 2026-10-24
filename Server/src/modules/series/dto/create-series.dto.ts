// =============================================================================
// KairoshiPortfolio — Create Series DTO
// =============================================================================

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MinLength,
  MaxLength,
} from 'class-validator';
import { PostCategory, PostStatus } from '@prisma/client';

export class CreateSeriesDto {
  @ApiProperty({
    description: 'Series title',
    example: 'Building Production-Grade Monorepo',
    minLength: 3,
    maxLength: 200,
  })
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  title: string;

  @ApiProperty({
    description: 'URL-friendly slug (lowercase letters, numbers, hyphens only)',
    example: 'building-production-monorepo',
    minLength: 3,
    maxLength: 200,
  })
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'Slug must be lowercase letters, numbers, and hyphens only (e.g. my-series-title)',
  })
  slug: string;

  @ApiProperty({
    description: 'Comprehensive description or overview of the series / case study',
    example: 'A complete step-by-step case study from architecture to production deployment.',
    minLength: 10,
  })
  @IsString()
  @MinLength(10)
  description: string;

  @ApiPropertyOptional({
    description: 'Cover image URL',
    example: 'https://res.cloudinary.com/kairoshi/image/upload/v1/series/cover.jpg',
  })
  @IsOptional()
  @IsUrl()
  coverImage?: string;

  @ApiProperty({
    description: 'Series category',
    enum: PostCategory,
    example: PostCategory.DEVELOPMENT,
  })
  @IsEnum(PostCategory)
  category: PostCategory;

  @ApiPropertyOptional({
    description: 'Series status',
    enum: PostStatus,
    default: PostStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  @ApiPropertyOptional({
    description: 'Pin this series as featured',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @ApiPropertyOptional({
    description: 'Ordered list of post IDs included in this series (Index 0 = Part 1)',
    type: [String],
    example: ['cuid1', 'cuid2', 'cuid3'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  postIds?: string[];
}
