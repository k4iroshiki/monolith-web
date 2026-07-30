// =============================================================================
// KairoshiPortfolio — Create Report DTO
// =============================================================================

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUrl, MaxLength, MinLength } from 'class-validator';
import { ReportType } from '@prisma/client';

export class CreateReportDto {
  @ApiProperty({
    description: 'Type of the report',
    enum: ReportType,
    example: ReportType.BUG,
  })
  @IsEnum(ReportType)
  type: ReportType;

  @ApiProperty({
    description: 'Detailed description of the report (supports Markdown)',
    example: `## Bug Report\n\n**Description:**\nThe navigation menu doesn't close when clicking outside.\n\n**Steps to reproduce:**\n1. Open the navigation menu\n2. Click anywhere outside the menu\n\n**Expected:** Menu closes\n**Actual:** Menu stays open`,
    minLength: 20,
    maxLength: 5000,
  })
  @IsString()
  @MinLength(20)
  @MaxLength(5000)
  description: string;

  @ApiPropertyOptional({
    description: 'URL of the page where the issue was found',
    example: 'https://kairoshi.dev/projects',
  })
  @IsOptional()
  @IsUrl()
  url?: string;
}
