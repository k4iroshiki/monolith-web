// =============================================================================
// KairoshiPortfolio — Contact Query DTO
// =============================================================================

import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { ContactStatus } from '@prisma/client';
import { PaginationQuery } from '@/common/interfaces';

export class ContactQueryDto implements PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';

  @ApiPropertyOptional({
    description: 'Filter by contact status',
    enum: ContactStatus,
  })
  @IsOptional()
  @IsEnum(ContactStatus)
  status?: ContactStatus;
}
