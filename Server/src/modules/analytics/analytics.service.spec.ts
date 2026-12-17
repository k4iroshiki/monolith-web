// =============================================================================
// KairoshiPortfolio — Analytics Service Spec
// =============================================================================

import { BadRequestException } from '@nestjs/common';
import { AnalyticsSite } from '@prisma/client';
import { AnalyticsService } from './analytics.service';
import { VisitDedupService } from './visit-dedup.service';

const SALT_SECRET = 'unit-test-salt-secret-value';
const JWT_SECRET = 'unit-test-jwt-secret';

function buildService() {
  const prisma = {
    dailyVisitorStat: {
      upsert: jest.fn(),
      aggregate: jest.fn(),
      findMany: jest.fn(),
    },
  };
  const configValues: Record<string, unknown> = {
    'analytics.saltSecret': SALT_SECRET,
    'analytics.timezone': 'UTC',
    'analytics.excludedIps': [],
    'jwt.secret': JWT_SECRET,
  };
  const configService = {
    get: jest.fn((key: string, defaultValue?: unknown) =>
      configValues[key] !== undefined ? configValues[key] : defaultValue,
    ),
  };
  const jwtService = { verifyAsync: jest.fn() };
  const dedup = { markUnique: jest.fn() };

  const service = new AnalyticsService(
    prisma as never,
    configService as never,
    jwtService as never,
    dedup as unknown as VisitDedupService,
  );

  return { service, prisma, configService, jwtService, dedup, configValues };
}

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36';

describe('AnalyticsService.recordVisit', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-17T10:00:00Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('menghitung hit pertama hari itu dan upsert agregat +1', async () => {
    const { service, prisma, dedup } = buildService();
    dedup.markUnique.mockResolvedValue(true);
    prisma.dailyVisitorStat.upsert.mockResolvedValue({});

    const counted = await service.recordVisit(
      AnalyticsSite.ORACLE,
      '203.0.113.7',
      BROWSER_UA,
    );

    expect(counted).toBe(true);
    expect(dedup.markUnique).toHaveBeenCalledTimes(1);
    expect(dedup.markUnique).toHaveBeenCalledWith(
      'site',
      'oracle',
      '2026-12-17',
      expect.any(String),
    );
    expect(prisma.dailyVisitorStat.upsert).toHaveBeenCalledTimes(1);
    expect(prisma.dailyVisitorStat.upsert).toHaveBeenCalledWith({
      where: {
        site_date: {
          site: AnalyticsSite.ORACLE,
          date: new Date('2026-12-17T00:00:00Z'),
        },
      },
      create: {
        site: AnalyticsSite.ORACLE,
        date: new Date('2026-12-17T00:00:00Z'),
        uniqueVisitors: 1,
      },
      update: { uniqueVisitors: { increment: 1 } },
    });
  });

  it('mengabaikan hit kedua dari IP yang sama pada hari yang sama (dedup)', async () => {
    const { service, prisma, dedup } = buildService();
    dedup.markUnique.mockResolvedValue(false);

    const counted = await service.recordVisit(
      AnalyticsSite.ORACLE,
      '203.0.113.7',
      BROWSER_UA,
    );

    expect(counted).toBe(false);
    expect(prisma.dailyVisitorStat.upsert).not.toHaveBeenCalled();
  });

  it('menolak user-agent crawler', async () => {
    const { service, prisma, dedup } = buildService();

    const counted = await service.recordVisit(
      AnalyticsSite.ORACLE,
      '203.0.113.7',
      'Mozilla/5.0 (compatible; Googlebot/2.1)',
    );

    expect(counted).toBe(false);
    expect(dedup.markUnique).not.toHaveBeenCalled();
    expect(prisma.dailyVisitorStat.upsert).not.toHaveBeenCalled();
  });

  it('menolak user-agent kosong (klien non-browser)', async () => {
    const { service, dedup } = buildService();

    const counted = await service.recordVisit(
      AnalyticsSite.ORACLE,
      '203.0.113.7',
      undefined,
    );

    expect(counted).toBe(false);
    expect(dedup.markUnique).not.toHaveBeenCalled();
  });

  it('tidak mencatat apa pun bila IP tidak bisa diselesaikan', async () => {
    const { service, dedup } = buildService();

    const counted = await service.recordVisit(
      AnalyticsSite.ORACLE,
      undefined,
      BROWSER_UA,
    );

    expect(counted).toBe(false);
    expect(dedup.markUnique).not.toHaveBeenCalled();
  });

  it('menolak site di luar enum yang diizinkan', async () => {
    const { service, dedup } = buildService();

    await expect(
      service.recordVisit('ATLAS' as AnalyticsSite, '203.0.113.7', BROWSER_UA),
    ).rejects.toThrow(BadRequestException);
    expect(dedup.markUnique).not.toHaveBeenCalled();
  });

  it('melewati IP admin yang dikecualikan lewat env', async () => {
    const { service, dedup, configValues } = buildService();
    configValues['analytics.excludedIps'] = ['203.0.113.9'];

    const counted = await service.recordVisit(
      AnalyticsSite.ORACLE,
      '203.0.113.9',
      BROWSER_UA,
    );

    expect(counted).toBe(false);
    expect(dedup.markUnique).not.toHaveBeenCalled();
  });

  it('melewati hit yang membawa Bearer JWT valid (sesi admin)', async () => {
    const { service, dedup, jwtService } = buildService();
    jwtService.verifyAsync.mockResolvedValue({ sub: 'user-1' });

    const counted = await service.recordVisit(
      AnalyticsSite.ORACLE,
      '203.0.113.7',
      BROWSER_UA,
      'Bearer valid-token',
    );

    expect(counted).toBe(false);
    expect(jwtService.verifyAsync).toHaveBeenCalledWith('valid-token', {
      secret: JWT_SECRET,
    });
    expect(dedup.markUnique).not.toHaveBeenCalled();
  });

  it('tetap menghitung bila Bearer tidak valid', async () => {
    const { service, dedup, jwtService, prisma } = buildService();
    jwtService.verifyAsync.mockRejectedValue(new Error('expired'));
    dedup.markUnique.mockResolvedValue(true);
    prisma.dailyVisitorStat.upsert.mockResolvedValue({});

    const counted = await service.recordVisit(
      AnalyticsSite.ORACLE,
      '203.0.113.7',
      BROWSER_UA,
      'Bearer not-a-token',
    );

    expect(counted).toBe(true);
    expect(dedup.markUnique).toHaveBeenCalledTimes(1);
  });
});

describe('AnalyticsService.recordVisitSafe', () => {
  it('menelan error pencatatan tanpa melempar', async () => {
    const { service } = buildService();
    const loggerWarn = jest
      .spyOn(service['logger'], 'warn')
      .mockImplementation(() => undefined);

    await expect(
      service.recordVisitSafe(
        'ATLAS' as AnalyticsSite,
        '203.0.113.7',
        BROWSER_UA,
      ),
    ).resolves.toBeUndefined();

    expect(loggerWarn).toHaveBeenCalled();
  });
});

describe('AnalyticsService.getSummary', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-17T10:00:00Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('menghitung today/7 hari/perubahan per situs dan null saat pembagi nol', async () => {
    const { service, prisma } = buildService();

    const sums: Record<string, number> = {
      'ORACLE:2026-12-17': 5,
      'ORACLE:2026-12-16': 4,
      'ORACLE:2026-12-11': 42,
      'ORACLE:2026-12-04': 40,
    };
    prisma.dailyVisitorStat.aggregate.mockImplementation(
      async ({ where }: { where: { site: string; date: { gte: Date } } }) => {
        const start = where.date.gte.toISOString().slice(0, 10);
        return {
          _sum: { uniqueVisitors: sums[`${where.site}:${start}`] ?? 0 },
        };
      },
    );

    const summary = await service.getSummary();

    expect(summary.sites.ORACLE).toEqual({
      today: 5,
      yesterday: 4,
      todayChangePct: 25,
      last7Days: 42,
      prev7Days: 40,
      changePct: 5,
    });
    expect(summary.sites.AETHER).toEqual({
      today: 0,
      yesterday: 0,
      todayChangePct: null,
      last7Days: 0,
      prev7Days: 0,
      changePct: null,
    });
  });
});

describe('AnalyticsService.getVisitorsSeries', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-17T10:00:00Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('mengisi deret 7 hari dengan 0 pada hari tanpa data, untuk semua situs', async () => {
    const { service, prisma } = buildService();

    prisma.dailyVisitorStat.findMany.mockResolvedValue([
      {
        site: 'ORACLE',
        date: new Date('2026-12-16T00:00:00Z'),
        uniqueVisitors: 2,
      },
      {
        site: 'ORACLE',
        date: new Date('2026-12-17T00:00:00Z'),
        uniqueVisitors: 1,
      },
    ]);

    const series = await service.getVisitorsSeries('7d');

    expect(series.sites.ORACLE).toHaveLength(7);
    expect(series.sites.ORACLE[0]).toEqual({ date: '2026-12-11', visitors: 0 });
    expect(series.sites.ORACLE[5]).toEqual({ date: '2026-12-16', visitors: 2 });
    expect(series.sites.ORACLE[6]).toEqual({ date: '2026-12-17', visitors: 1 });

    expect(series.sites.AETHER).toHaveLength(7);
    expect(series.sites.AETHER.every((point) => point.visitors === 0)).toBe(true);
  });

  it('menghormati rentang 30d', async () => {
    const { service, prisma } = buildService();
    prisma.dailyVisitorStat.findMany.mockResolvedValue([]);

    const series = await service.getVisitorsSeries('30d');

    expect(series.sites.ORACLE).toHaveLength(30);
    expect(series.sites.ORACLE[29].date).toBe('2026-12-17');
  });
});
