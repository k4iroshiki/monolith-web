// =============================================================================
// KairoshiPortfolio — Health Service
// =============================================================================

import { Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { PrismaService } from '@/config/database';

@Injectable()
export class HealthService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {}

  getStatus() {
    const mem = process.memoryUsage();
    return {
      status: 'ok',
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      memory: {
        heapUsed: `${Math.round(mem.heapUsed / 1024 / 1024)}MB`,
        heapTotal: `${Math.round(mem.heapTotal / 1024 / 1024)}MB`,
        rss: `${Math.round(mem.rss / 1024 / 1024)}MB`,
      },
    };
  }

  async checkDatabase() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', latency: 'connected' };
    } catch (error: any) {
      return { status: 'error', message: error?.message ?? 'Unknown error' };
    }
  }

  async checkRedis() {
    try {
      const key = '__health_check__';
      await this.cacheManager.set(key, 'ok', 5);
      const val = await this.cacheManager.get(key);
      return { status: val === 'ok' ? 'ok' : 'error' };
    } catch (error: any) {
      return { status: 'error', message: error?.message ?? 'Unknown error' };
    }
  }
}
