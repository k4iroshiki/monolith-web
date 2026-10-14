import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PasswordResetService } from './password-reset.service';
import { jwtModuleConfig } from '@/config/jwt';
import { PrismaService } from '@/config/database';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [ConfigModule, JwtModule.registerAsync(jwtModuleConfig), MailModule],
  controllers: [AuthController],
  providers: [AuthService, PasswordResetService, PrismaService],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
