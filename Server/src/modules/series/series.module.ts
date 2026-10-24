// =============================================================================
// KairoshiPortfolio — Series Module
// =============================================================================

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SeriesController } from './series.controller';
import { SeriesService } from './series.service';
import { PrismaService } from '@/config/database';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule, ConfigModule],
  controllers: [SeriesController],
  providers: [SeriesService, PrismaService],
  exports: [SeriesService],
})
export class SeriesModule {}
