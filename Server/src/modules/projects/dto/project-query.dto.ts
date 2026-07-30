// =============================================================================
// KairoshiPortfolio — Project Query DTO
// =============================================================================

import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { ProjectStatus } from '@prisma/client';
import { Transform } from 'class-transformer';
import { PaginationQuery } from '@/common/interfaces';

export class ProjectQueryDto implements PaginationQuery {
  @ApiPropertyOptional({ type: Number, example: 1 })
  page?: number;

  @ApiPropertyOptional({ type: Number, example: 10 })
  limit?: number;

  @ApiPropertyOptional({ type: String })
  search?: string;

  @ApiPropertyOptional({ type: String, example: 'createdAt' })
  sortBy?: string;

  @ApiPropertyOptional({ enum: ['asc', 'desc'], example: 'desc' })
  sortOrder?: 'asc' | 'desc';

  @ApiPropertyOptional({ enum: ProjectStatus })
  @IsOptional()
  @IsEnum(ProjectStatus)
  status?: ProjectStatus;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  featured?: boolean;
}
