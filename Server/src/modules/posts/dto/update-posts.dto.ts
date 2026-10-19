// =============================================================================
// KairoshiPortfolio — Update Post DTO
// =============================================================================

import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, ArrayMaxSize, ValidateNested } from 'class-validator';
import { CreatePostDto, PostResourceItemDto } from './create-posts.dto';

export class UpdatePostDto extends PartialType(CreatePostDto) {
  // Override eksplisit karena PartialType tidak propagate @Type() dari class-transformer.
  // Tanpa ini, resources dikirim sebagai plain object dan @IsEnum di PostResourceItemDto gagal.
  @ApiPropertyOptional({
    description: 'Resource links (max 5) — live demo, source code, docs, etc.',
    type: [PostResourceItemDto],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5, { message: 'Maximum 5 resources allowed per article' })
  @ValidateNested({ each: true })
  @Type(() => PostResourceItemDto)
  resources?: PostResourceItemDto[];
}
