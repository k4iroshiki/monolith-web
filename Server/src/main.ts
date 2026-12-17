// =============================================================================
// KairoshiPortfolio — Entry Point (main.ts)
// =============================================================================

import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';

import { AppModule } from './app.module';
import { buildCorsOptions } from '@/config/cors';
import { setupSwagger } from '@/config/swagger';
import { createWinstonLogger } from '@/common/logger';

async function bootstrap() {
  // ── App instance ──────────────────────────────────────────────────────────
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const configService = app.get(ConfigService);

  const nodeEnv = configService.get<string>('app.nodeEnv', 'development');
  const port = configService.get<number>('app.port', 5000);
  const host = configService.get<string>('app.host', 'localhost');
  const apiPrefix = configService.get<string>('app.apiPrefix', 'api');
  const apiVersion = configService.get<string>('app.apiVersion', 'v1');
  const corsOrigin = configService.get<string[]>('cors.origin', ['http://localhost:3000']);

  // ── Proxy trust ────────────────────────────────────────────────────────────
  // Server selalu di belakang Nginx (produksi) atau proxy dev; tanpa ini
  // req.ip dan throttler memakai IP proxy, bukan IP pengunjung.
  app.getHttpAdapter().getInstance().set('trust proxy', 1);

  // ── Logger ────────────────────────────────────────────────────────────────
  app.useLogger(createWinstonLogger(nodeEnv));

  // ── Security ──────────────────────────────────────────────────────────────
  app.use(helmet());
  app.use(compression());
  app.use(cookieParser());

  // ── CORS ──────────────────────────────────────────────────────────────────
  app.enableCors(buildCorsOptions(corsOrigin));

  // ── API Prefix & Versioning ───────────────────────────────────────────────
  app.setGlobalPrefix(apiPrefix);
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: apiVersion.replace('v', ''),
  });

  // ── Global Validation Pipe ────────────────────────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // ── Swagger (non-production only) ─────────────────────────────────────────
  if (nodeEnv !== 'production') {
    setupSwagger(app, apiPrefix);
  }

  // ── Shutdown hooks ────────────────────────────────────────────────────────
  app.enableShutdownHooks();

  // ── Start ─────────────────────────────────────────────────────────────────
  await app.listen(port);

  const url = `http://${host}:${port}`;
  console.log(`\n Server running at ${url}/${apiPrefix}`);
  console.log(` Swagger docs at ${url}/${apiPrefix}/docs`);
  console.log(` Environment: ${nodeEnv}\n`);
}

bootstrap();
