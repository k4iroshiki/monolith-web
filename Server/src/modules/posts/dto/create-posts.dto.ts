// =============================================================================
// KairoshiPortfolio — Create Post DTO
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
  MaxLength,
  MinLength,
} from 'class-validator';
import { PostCategory, PostStatus } from '@prisma/client';

export class ResourceItemDto {
  @IsString()
  @MaxLength(200)
  title: string;

  @IsUrl()
  url: string;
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
    example: 'https://cdn.kairoshi.dev/posts/monorepo-cover.jpg',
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
    description: 'Tag slugs to attach to this post',
    type: [String],
    example: ['nextjs', 'monorepo', 'npm'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagSlugs?: string[];

  @ApiPropertyOptional({
    description: 'External references shown at the bottom of the article',
    example: [{ title: 'npm Workspaces docs', url: 'https://docs.npmjs.com/cli/v7/using-npm/workspaces' }],
  })
  @IsOptional()
  @IsArray()
  references?: ResourceItemDto[];

  @ApiPropertyOptional({
    description: 'Related work links shown at the bottom of the article',
    example: [{ title: 'KairoshiPortfolio on GitHub', url: 'https://github.com/kairoshi/portfolio' }],
  })
  @IsOptional()
  @IsArray()
  relatedWork?: ResourceItemDto[];
}
