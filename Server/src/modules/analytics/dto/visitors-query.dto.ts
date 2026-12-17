// =============================================================================
// KairoshiPortfolio — Visitors Query DTO
// =============================================================================

import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';

export const VISITOR_RANGES = ['7d', '30d', '90d'] as const;

export type VisitorRange = (typeof VISITOR_RANGES)[number];

export function visitorRangeDays(range: VisitorRange): number {
  return Number(range.slice(0, -1));
}

export class VisitorsQueryDto {
  @ApiPropertyOptional({
    description: 'Day window of the returned series',
    enum: VISITOR_RANGES,
    example: '7d',
  })
  @IsOptional()
  @IsIn(VISITOR_RANGES as unknown as string[])
  range: VisitorRange = '7d';
}
