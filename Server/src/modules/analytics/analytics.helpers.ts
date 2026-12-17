// =============================================================================
// KairoshiPortfolio — Analytics Helpers
// =============================================================================
// Fungsi murni (tanpa dependency Nest) agar mudah di-unit-test:
// hash IP bersalt harian, deteksi bot, perhitungan perubahan persentase,
// kunci hari (timezone-aware), dan pengisian deret harian.

import { createHmac } from 'crypto';

export interface DailyPoint {
  date: string; // YYYY-MM-DD
  visitors: number;
}

/** Salt harian: HMAC(secret, hari) — berputar otomatis tiap pergantian tanggal. */
function dailySalt(saltSecret: string, dayKey: string): string {
  return createHmac('sha256', saltSecret).update(dayKey).digest('hex');
}

/** Hash IP untuk hari tertentu. Tidak bisa dibalikkan menjadi IP tanpa salt harian. */
export function hashIp(
  saltSecret: string,
  dayKey: string,
  ip: string,
): string {
  return createHmac('sha256', dailySalt(saltSecret, dayKey))
    .update(ip)
    .digest('hex');
}

export function isBotUserAgent(
  userAgent: string | undefined,
  tokens: readonly string[],
): boolean {
  if (!userAgent || userAgent.trim().length === 0) return true;
  const ua = userAgent.toLowerCase();
  return tokens.some((token) => ua.includes(token));
}

/** null saat periode sebelumnya 0 — menghindari pembagian nol. */
export function percentChange(
  current: number,
  previous: number,
): number | null {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

/** Kunci hari (YYYY-MM-DD) menurut timezone agregat, bukan timezone server. */
export function dayKeyFor(now: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

function dayKeyToDate(dayKey: string): Date {
  return new Date(`${dayKey}T00:00:00Z`);
}

function dateToDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function offsetDayKey(dayKey: string, offsetDays: number): string {
  const date = dayKeyToDate(dayKey);
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return dateToDayKey(date);
}

export function dateBoundaryFromDayKey(dayKey: string): Date {
  return dayKeyToDate(dayKey);
}

/** Deret harian berisi semua hari (diisi 0 saat tidak ada baris DB). */
export function fillDailySeries(
  rows: { date: string; visitors: number }[],
  days: number,
  endDayKey: string,
): DailyPoint[] {
  const byDate = new Map(rows.map((row) => [row.date, row.visitors]));
  const series: DailyPoint[] = [];

  for (let i = days - 1; i >= 0; i -= 1) {
    const date = offsetDayKey(endDayKey, -i);
    series.push({ date, visitors: byDate.get(date) ?? 0 });
  }

  return series;
}
