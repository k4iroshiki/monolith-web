// =============================================================================
// KairoshiPortfolio — Analytics Helpers Spec
// =============================================================================

import {
  dayKeyFor,
  fillDailySeries,
  hashIp,
  isBotUserAgent,
  offsetDayKey,
  percentChange,
} from './analytics.helpers';
import { BOT_USER_AGENT_TOKENS } from './bot-user-agents';

describe('hashIp', () => {
  const secret = 'unit-test-salt-secret-16chars';

  it('deterministik untuk kombinasi input yang sama', () => {
    expect(hashIp(secret, '2026-12-17', '203.0.113.7')).toBe(
      hashIp(secret, '2026-12-17', '203.0.113.7'),
    );
  });

  it('berbeda antar hari (salt berotasi otomatis)', () => {
    expect(hashIp(secret, '2026-12-17', '203.0.113.7')).not.toBe(
      hashIp(secret, '2026-12-18', '203.0.113.7'),
    );
  });

  it('berbeda antar IP pada hari yang sama', () => {
    expect(hashIp(secret, '2026-12-17', '203.0.113.7')).not.toBe(
      hashIp(secret, '2026-12-17', '198.51.100.9'),
    );
  });
});

describe('isBotUserAgent', () => {
  it('menolak UA crawler', () => {
    expect(
      isBotUserAgent('Mozilla/5.0 (compatible; Googlebot/2.1)', BOT_USER_AGENT_TOKENS),
    ).toBe(true);
  });

  it('menolak UA kosong atau hilang', () => {
    expect(isBotUserAgent(undefined, BOT_USER_AGENT_TOKENS)).toBe(true);
    expect(isBotUserAgent('   ', BOT_USER_AGENT_TOKENS)).toBe(true);
  });

  it('menerima UA browser biasa', () => {
    expect(
      isBotUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36',
        BOT_USER_AGENT_TOKENS,
      ),
    ).toBe(false);
  });
});

describe('percentChange', () => {
  it('null saat periode sebelumnya 0 (hindari pembagian nol)', () => {
    expect(percentChange(5, 0)).toBeNull();
  });

  it('menghitung perubahan dan membulatkan satu desimal', () => {
    expect(percentChange(150, 100)).toBe(50);
    expect(percentChange(92, 100)).toBe(-8);
    expect(percentChange(1, 3)).toBe(-66.7);
  });

  it('0 saat nilainya stabil', () => {
    expect(percentChange(42, 42)).toBe(0);
  });
});

describe('dayKeyFor / offsetDayKey', () => {
  it('bucket hari mengikuti timezone konfigurasi, bukan TZ server', () => {
    // 2026-12-17 17:30 UTC = 2026-12-18 00:30 WIB
    const now = new Date('2026-12-17T17:30:00Z');
    expect(dayKeyFor(now, 'UTC')).toBe('2026-12-17');
    expect(dayKeyFor(now, 'Asia/Jakarta')).toBe('2026-12-18');
  });

  it('offset mundur/maju konsisten dengan batas UTC', () => {
    expect(offsetDayKey('2026-03-01', -1)).toBe('2026-02-28');
    expect(offsetDayKey('2026-12-31', 1)).toBe('2027-01-01');
  });
});

describe('fillDailySeries', () => {
  it('mengisi hari tanpa baris DB dengan 0 dan menjaga urutan', () => {
    const rows = [
      { date: '2026-12-15', visitors: 3 },
      { date: '2026-12-17', visitors: 1 },
    ];
    const series = fillDailySeries(rows, 3, '2026-12-17');

    expect(series).toEqual([
      { date: '2026-12-15', visitors: 3 },
      { date: '2026-12-16', visitors: 0 },
      { date: '2026-12-17', visitors: 1 },
    ]);
  });

  it('mengembalikan deret nol saat tidak ada baris sama sekali', () => {
    const series = fillDailySeries([], 2, '2026-12-17');
    expect(series).toHaveLength(2);
    expect(series.every((point) => point.visitors === 0)).toBe(true);
  });
});
