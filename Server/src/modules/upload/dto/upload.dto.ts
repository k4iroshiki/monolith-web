// =============================================================================
// KairoshiPortfolio — Upload DTO
// =============================================================================

import { ApiProperty } from '@nestjs/swagger';

export class UploadResponseDto {
  @ApiProperty({ example: 'https://res.cloudinary.com/...' })
  url: string;

  @ApiProperty({ example: 'portfolio/projects/abc123' })
  publicId: string;

  @ApiProperty({ example: 1920 })
  width: number;

  @ApiProperty({ example: 1080 })
  height: number;

  @ApiProperty({ example: 'webp' })
  format: string;

  @ApiProperty({ example: 'portfolio/projects' })
  folder: string;
}
