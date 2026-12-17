// =============================================================================
// KairoshiPortfolio — Record Visit DTO
// =============================================================================

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { AnalyticsSite } from '@prisma/client';

export class RecordVisitDto {
  @ApiProperty({
    description: 'Site identifier the visit belongs to',
    enum: AnalyticsSite,
    example: 'ORACLE',
  })
  @IsEnum(AnalyticsSite)
  site: AnalyticsSite;

  @ApiPropertyOptional({
    description: 'Page path of the visit. Validated for payload hygiene only — never persisted.',
    example: '/articles/building-monorepo-npm-workspaces',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2048)
  path?: string;
}
