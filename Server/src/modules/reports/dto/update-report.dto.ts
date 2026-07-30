// =============================================================================
// KairoshiPortfolio — Update Report DTO
// =============================================================================

import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { ReportStatus } from '@prisma/client';

export class UpdateReportDto {
  @ApiPropertyOptional({
    description: 'New status for the report',
    enum: ReportStatus,
    example: ReportStatus.IN_PROGRESS,
  })
  @IsOptional()
  @IsEnum(ReportStatus)
  status?: ReportStatus;

  @ApiPropertyOptional({
    description: 'Updated description (supports Markdown)',
    example: '## Updated description\n\nAdditional details added.',
    minLength: 20,
    maxLength: 5000,
  })
  @IsOptional()
  @IsString()
  @MinLength(20)
  @MaxLength(5000)
  description?: string;
}
