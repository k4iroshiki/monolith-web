// =============================================================================
// KairoshiPortfolio — Analytics Module
// =============================================================================

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { VisitDedupService } from './visit-dedup.service';
import { PrismaService } from '@/config/database';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [ConfigModule, AuthModule],
  controllers: [AnalyticsController],
  providers: [AnalyticsService, VisitDedupService, PrismaService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
