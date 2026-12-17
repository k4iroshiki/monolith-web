import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { ContentLanguage } from '@prisma/client';

export class ForkPostDto {
  @ApiProperty({
    description: 'Target language for the new translation version',
    enum: ContentLanguage,
    example: ContentLanguage.EN,
  })
  @IsEnum(ContentLanguage)
  targetLanguage: ContentLanguage;
}
