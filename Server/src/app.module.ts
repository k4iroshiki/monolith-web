// =============================================================================
// KairoshiPortfolio — App Module
// =============================================================================

import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { CacheModule } from '@nestjs/cache-manager';
import { ScheduleModule } from '@nestjs/schedule';

import {
  appConfig,
  databaseConfig,
  redisConfig,
  jwtConfig,
  corsConfig,
  smtpConfig,
  cloudinaryConfig,
  throttleConfig,
  blogConfig,
  analyticsConfig,
  envValidationSchema,
} from '@/config/env';
import { redisCacheConfig } from '@/config/redis';
import { PrismaService } from '@/config/database';
import { AllExceptionsFilter } from '@/filters';
import { LoggingInterceptor, TransformInterceptor } from '@/interceptors';
import { LoggerMiddleware } from '@/middleware';

// ── Feature Modules ───────────────────────────────────────────────────────────
import { AuthModule } from './modules/auth/auth.module';
import { UploadModule } from './modules/upload/upload.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { ContactModule } from './modules/contact/contact.module';
import { ReportModule } from './modules/reports/report.module';
import { HealthModule } from './modules/health/health.module';
import { PostsModule } from './modules/posts/posts.module';
import { TagsModule } from './modules/tags/tags.module';
import { SeriesModule } from './modules/series/series.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';

@Module({
  imports: [
    // ── Config ──────────────────────────────────────────────────────────────
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
      load: [
        appConfig,
        databaseConfig,
        redisConfig,
        jwtConfig,
        corsConfig,
        smtpConfig,
        cloudinaryConfig,
        throttleConfig,
        blogConfig,
        analyticsConfig,
      ],
      validationSchema: envValidationSchema,
      validationOptions: {
        abortEarly: false,
        allowUnknown: true,
      },
    }),

    // ── Cache (Redis) ────────────────────────────────────────────────────────
    CacheModule.registerAsync(redisCacheConfig),

    // ── Rate Limiting ────────────────────────────────────────────────────────
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => [
        {
          ttl: configService.get<number>('throttle.ttl'),
          limit: configService.get<number>('throttle.limit'),
        },
      ],
      inject: [ConfigService],
    }),

    // ── Scheduler ────────────────────────────────────────────────────────────
    ScheduleModule.forRoot(),

    // ── Feature Modules ──────────────────────────────────────────────────────
    AuthModule,
    UploadModule,
    ProjectsModule,
    ContactModule,
    ReportModule,
    HealthModule,
    PostsModule,
    TagsModule,
    SeriesModule,
    AnalyticsModule,
  ],
  providers: [
    PrismaService,

    // ── Global Guards ────────────────────────────────────────────────────────
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },

    // ── Global Filters ───────────────────────────────────────────────────────
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },

    // ── Global Interceptors ──────────────────────────────────────────────────
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
  exports: [PrismaService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(LoggerMiddleware).forRoutes('*path');
  }
}
