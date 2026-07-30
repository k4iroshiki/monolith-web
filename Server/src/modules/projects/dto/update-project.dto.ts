// =============================================================================
// KairoshiPortfolio — Update Project DTO
// =============================================================================

import { PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreateProjectDto } from './create-project.dto';

export class UpdateProjectDto extends PartialType(CreateProjectDto) {
  @ApiPropertyOptional({
    example: 'my-awesome-project',
    description: 'Custom slug (auto-generated if not provided)',
  })
  @IsOptional()
  @IsString()
  slug?: string;
}
