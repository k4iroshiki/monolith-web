// =============================================================================
// KairoshiPortfolio — Visit Dedup Service
// =============================================================================
// Dedup unik-harian memakai Redis SET NX + TTL 24 jam. cache-manager/keyv
// tidak punya operasi set-if-absent atomik, jadi modul ini memakai ioredis
// (dependency yang sudah ada) langsung. Bentuk kuncinya generik:
//   visit:uniq:{scope}:{scopeId}:{dayKey}:{ipHash}
// sehingga bisa dipakai ulang (mis. view count proyek: scope "project").

import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

const DEDUP_TTL_SECONDS = 24 * 60 * 60;

@Injectable()
export class VisitDedupService implements OnModuleDestroy {
  private readonly logger = new Logger(VisitDedupService.name);
  private readonly client: Redis;

  constructor(configService: ConfigService) {
    this.client = new Redis({
      host: configService.get<string>('redis.host'),
      port: configService.get<number>('redis.port'),
      password: configService.get<string>('redis.password') || undefined,
      maxRetriesPerRequest: 2,
      lazyConnect: false,
    });
    this.client.on('error', (err: unknown) => {
      this.logger.warn(`Visit dedup Redis error: ${String(err)}`);
    });
  }

  /** true bila kombinasi ini belum pernah tercatat hari itu (hit pertama). */
  async markUnique(
    scope: string,
    scopeId: string,
    dayKey: string,
    ipHash: string,
  ): Promise<boolean> {
    const key = `visit:uniq:${scope}:${scopeId}:${dayKey}:${ipHash}`;
    const result = await this.client.set(
      key,
      '1',
      'EX',
      DEDUP_TTL_SECONDS,
      'NX',
    );
    return result === 'OK';
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.quit().catch(() => this.client.disconnect());
  }
}
