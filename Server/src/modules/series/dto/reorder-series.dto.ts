// =============================================================================
// KairoshiPortfolio — Reorder Series Items DTO
// =============================================================================

import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class SeriesItemOrderDto {
  @ApiProperty({
    description: 'Post ID',
    example: 'cm0abc123...',
  })
  @IsString()
  @IsNotEmpty()
  postId: string;

  @ApiProperty({
    description: 'Chapter/Part order (starts at 1)',
    example: 1,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  order: number;
}

export class ReorderSeriesDto {
  @ApiProperty({
    description: 'List of post IDs with their new sequential order',
    type: [SeriesItemOrderDto],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => SeriesItemOrderDto)
  items: SeriesItemOrderDto[];
}
