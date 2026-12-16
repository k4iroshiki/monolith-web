// =============================================================================
// KairoshiPortfolio — Create Post DTO
// =============================================================================

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PostCategory, PostStatus, ContentLanguage } from '@prisma/client';

export enum ResourceType {
  LIVE_DEMO     = 'LIVE_DEMO',
  SOURCE_CODE   = 'SOURCE_CODE',
  ASSETS        = 'ASSETS',
  DOCUMENTATION = 'DOCUMENTATION',
  DESIGN        = 'DESIGN',
  OTHER         = 'OTHER',
}

export class PostResourceItemDto {
  @ApiProperty({
    description: 'Resource type',
    enum: ResourceType,
    example: ResourceType.LIVE_DEMO,
  })
  @IsEnum(ResourceType)
  type: ResourceType;

  @ApiProperty({
    description: 'Resource URL',
    example: 'https://demo.kairoshi.dev/project',
  })
  @IsUrl()
  url: string;

  @ApiPropertyOptional({
    description: 'Short description of the resource (optional)',
    example: 'Live preview of the deployed app',
    maxLength: 200,
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  description?: string;
}

export class CreatePostDto {
  @ApiProperty({
    description: 'Article title',
    example: 'Building a Monorepo with npm Workspaces',
    maxLength: 200,
  })
  @IsString()
  @MinLength(5)
  @MaxLength(200)
  title: string;

  @ApiProperty({
    description: 'URL-friendly slug (lowercase, hyphens only)',
    example: 'building-monorepo-npm-workspaces',
  })
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'Slug must be lowercase letters, numbers, and hyphens only',
  })
  slug: string;

  @ApiProperty({
    description: 'Short excerpt shown on listing cards (plain text)',
    example: 'A walkthrough of structuring a multi-app monorepo using npm workspaces and shared configs.',
    maxLength: 300,
  })
  @IsString()
  @MinLength(10)
  @MaxLength(300)
  excerpt: string;

  @ApiProperty({
    description: 'Full article body (Markdown)',
    example: '## Introduction\n\nMonorepos are...',
  })
  @IsString()
  @MinLength(50)
  content: string;

  @ApiPropertyOptional({
    description: 'Cover image URL',
    example: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
  })
  @IsOptional()
  @IsUrl()
  coverImage?: string;

  @ApiProperty({
    description: 'Article category',
    enum: PostCategory,
    example: PostCategory.DEVELOPMENT,
  })
  @IsEnum(PostCategory)
  category: PostCategory;

  @ApiPropertyOptional({
    description: 'Article status (defaults to DRAFT)',
    enum: PostStatus,
    default: PostStatus.DRAFT,
  })
  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  @ApiPropertyOptional({
    description: 'Pin this article as featured',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @ApiPropertyOptional({
    description: 'Expected release date for ONGOING articles (ISO 8601)',
    example: '2026-12-01T00:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  expectedDate?: string;

  @ApiPropertyOptional({
    description: 'Content language of this record (article language is bound to the record/slug, not to UI preferences)',
    enum: ContentLanguage,
    default: ContentLanguage.ID,
  })
  @IsOptional()
  @IsEnum(ContentLanguage)
  language?: ContentLanguage;

  @ApiPropertyOptional({
    description: 'Shared translation group id. Omit to start a new group; send an existing group id to add another language version of the same article.',
    example: 'legacy-cm0abc123',
  })
  @IsOptional()
  @IsString()
  translationGroupId?: string;

  @ApiPropertyOptional({
    description: 'Tag slugs to attach to this post',
    type: [String],
    example: ['nextjs', 'monorepo', 'npm'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagSlugs?: string[];

  @ApiPropertyOptional({
    description: 'Resource links (max 5) — live demo, source code, docs, etc.',
    type: [PostResourceItemDto],
    example: [
      { type: 'LIVE_DEMO', url: 'https://demo.kairoshi.dev', description: 'Live preview' },
      { type: 'SOURCE_CODE', url: 'https://github.com/kairoshi/portfolio' },
    ],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5, { message: 'Maximum 5 resources allowed per article' })
  @ValidateNested({ each: true })
  @Type(() => PostResourceItemDto)
  resources?: PostResourceItemDto[];
}
