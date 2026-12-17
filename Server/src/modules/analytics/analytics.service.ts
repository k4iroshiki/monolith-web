// =============================================================================
// KairoshiPortfolio — Analytics Service
// =============================================================================
// Metrik: estimasi pengunjung unik per hari per situs, berbasis hash IP
// bersalt harian (IP mentah tidak pernah disimpan — DB hanya agregat harian,
// Redis hanya hash, log tidak mencatat IP).

import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AnalyticsSite } from '@prisma/client';
import { PrismaService } from '@/config/database';
import {
  DailyPoint,
  dateBoundaryFromDayKey,
  dayKeyFor,
  fillDailySeries,
  hashIp,
  isBotUserAgent,
  offsetDayKey,
  percentChange,
} from './analytics.helpers';
import { BOT_USER_AGENT_TOKENS } from './bot-user-agents';
import { VisitDedupService } from './visit-dedup.service';
import { visitorRangeDays, VisitorRange } from './dto/visitors-query.dto';

const SITES: AnalyticsSite[] = [AnalyticsSite.ORACLE, AnalyticsSite.AETHER];
const DEDUP_SCOPE_SITE = 'site';

export interface SiteSummary {
  today: number;
  yesterday: number;
  todayChangePct: number | null;
  last7Days: number;
  prev7Days: number;
  changePct: number | null;
}

export interface VisitorsSeries {
  sites: Record<AnalyticsSite, DailyPoint[]>;
}

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
    private readonly dedup: VisitDedupService,
  ) {}

  // ── POST /analytics/visit ──────────────────────────────────────────────────

  /**
   * Mengembalikan true bila hit ini tercatat sebagai pengunjung unik baru.
   * Nilai balik hanya dipakai unit test — controller tidak menunggu hasil.
   */
  async recordVisit(
    site: AnalyticsSite,
    ip: string | undefined,
    userAgent: string | undefined,
    authorization?: string,
  ): Promise<boolean> {
    if (!SITES.includes(site)) {
      throw new BadRequestException(`Unknown analytics site: ${site}`);
    }
    if (!ip) return false;
    if (isBotUserAgent(userAgent, BOT_USER_AGENT_TOKENS)) return false;

    const excludedIps = this.configService.get<string[]>(
      'analytics.excludedIps',
      [],
    );
    if (excludedIps.includes(ip)) return false;

    if (await this.hasValidBearerToken(authorization)) return false;

    const dayKey = dayKeyFor(
      new Date(),
      this.configService.get<string>('analytics.timezone', 'UTC'),
    );
    const ipHash = hashIp(
      this.configService.get<string>('analytics.saltSecret'),
      dayKey,
      ip,
    );

    const unique = await this.dedup.markUnique(
      DEDUP_SCOPE_SITE,
      site.toLowerCase(),
      dayKey,
      ipHash,
    );
    if (!unique) return false;

    await this.prisma.dailyVisitorStat.upsert({
      where: {
        site_date: { site, date: dateBoundaryFromDayKey(dayKey) },
      },
      create: {
        site,
        date: dateBoundaryFromDayKey(dayKey),
        uniqueVisitors: 1,
      },
      update: { uniqueVisitors: { increment: 1 } },
    });

    return true;
  }

  /**
   * Varian fire-and-forget untuk controller: menelan error agar beacon tetap
   * murah, dan log tidak pernah memuat IP.
   */
  async recordVisitSafe(
    site: AnalyticsSite,
    ip: string | undefined,
    userAgent: string | undefined,
    authorization?: string,
  ): Promise<void> {
    try {
      await this.recordVisit(site, ip, userAgent, authorization);
    } catch (err: unknown) {
      this.logger.warn(
        `Analytics visit recording failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  // ── GET /analytics/summary ──────────────────────────────────────────────────

  async getSummary(): Promise<{ sites: Record<AnalyticsSite, SiteSummary> }> {
    const dayKey = dayKeyFor(
      new Date(),
      this.configService.get<string>('analytics.timezone', 'UTC'),
    );

    const sites = {} as Record<AnalyticsSite, SiteSummary>;

    for (const site of SITES) {
      const today = await this.sumRange(site, dayKey, dayKey);
      const yesterday = await this.sumRange(
        site,
        offsetDayKey(dayKey, -1),
        offsetDayKey(dayKey, -1),
      );
      const last7Days = await this.sumRange(
        site,
        offsetDayKey(dayKey, -6),
        dayKey,
      );
      const prev7Days = await this.sumRange(
        site,
        offsetDayKey(dayKey, -13),
        offsetDayKey(dayKey, -7),
      );

      sites[site] = {
        today,
        yesterday,
        todayChangePct: percentChange(today, yesterday),
        last7Days,
        prev7Days,
        changePct: percentChange(last7Days, prev7Days),
      };
    }

    return { sites };
  }

  // ── GET /analytics/visitors ────────────────────────────────────────────────

  async getVisitorsSeries(
    range: VisitorRange,
  ): Promise<VisitorsSeries> {
    const days = visitorRangeDays(range);
    const endDayKey = dayKeyFor(
      new Date(),
      this.configService.get<string>('analytics.timezone', 'UTC'),
    );
    const startDayKey = offsetDayKey(endDayKey, -(days - 1));

    const rows = await this.prisma.dailyVisitorStat.findMany({
      where: {
        site: { in: SITES },
        date: {
          gte: dateBoundaryFromDayKey(startDayKey),
          lte: dateBoundaryFromDayKey(endDayKey),
        },
      },
      select: { site: true, date: true, uniqueVisitors: true },
      orderBy: { date: 'asc' },
    });

    const bySite = new Map<AnalyticsSite, { date: string; visitors: number }[]>(
      SITES.map((site) => [site, []]),
    );
    for (const row of rows) {
      bySite.get(row.site)?.push({
        date: row.date.toISOString().slice(0, 10),
        visitors: row.uniqueVisitors,
      });
    }

    const sites = {} as Record<AnalyticsSite, DailyPoint[]>;
    for (const site of SITES) {
      sites[site] = fillDailySeries(
        bySite.get(site) ?? [],
        days,
        endDayKey,
      );
    }

    return { sites };
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  private async sumRange(
    site: AnalyticsSite,
    startDayKey: string,
    endDayKey: string,
  ): Promise<number> {
    const aggregate = await this.prisma.dailyVisitorStat.aggregate({
      _sum: { uniqueVisitors: true },
      where: {
        site,
        date: {
          gte: dateBoundaryFromDayKey(startDayKey),
          lte: dateBoundaryFromDayKey(endDayKey),
        },
      },
    });
    return aggregate._sum.uniqueVisitors ?? 0;
  }

  /** Sesi admin membawa Bearer JWT — hit dari sesi tersebut tidak dihitung. */
  private async hasValidBearerToken(
    authorization: string | undefined,
  ): Promise<boolean> {
    const [type, token] = authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) return false;

    try {
      await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('jwt.secret'),
      });
      return true;
    } catch {
      return false;
    }
  }
}
