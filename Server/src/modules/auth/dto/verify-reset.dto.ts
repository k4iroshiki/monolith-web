import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, Matches, MaxLength } from 'class-validator';

export class VerifyResetCodeDto {
  @ApiProperty({ example: 'admin@kairoshi.dev' })
  @IsEmail()
  @MaxLength(254)
  email: string;

  @ApiProperty({ example: '123456', description: '6-digit code sent by email' })
  @Matches(/^\d{6}$/, { message: 'code must be exactly 6 digits' })
  code: string;
}