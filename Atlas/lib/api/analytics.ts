// =============================================================================
// KairoshiPortfolio Admin — Analytics API
// =============================================================================
// Estimasi pengunjung unik harian per situs (ORACLE, AETHER). Endpoint admin
// dibaca dari server lewat apiFetch agar token tetap di server.

import { apiFetch } from './client';

export type VisitorRange = '7d' | '30d' | '90d';

export const VISITOR_RANGES: VisitorRange[] = ['7d', '30d', '90d'];

export interface SiteSummary {
  today: number;
  yesterday: number;
  todayChangePct: number | null;
  last7Days: number;
  prev7Days: number;
  changePct: number | null;
}

export interface VisitorSummary {
  sites: Record<'ORACLE' | 'AETHER', SiteSummary>;
}

export interface DailyPoint {
  date: string;
  visitors: number;
}

export interface VisitorSeries {
  sites: Record<'ORACLE' | 'AETHER', DailyPoint[]>;
}

export function parseVisitorRange(value: string | undefined): VisitorRange {
  return VISITOR_RANGES.includes(value as VisitorRange) ? (value as VisitorRange) : '7d';
}

export async function getVisitorSummary(): Promise<VisitorSummary> {
  const res = await apiFetch<{ data: VisitorSummary }>('/analytics/summary');
  return res.data;
}

export async function getVisitorSeries(range: VisitorRange): Promise<VisitorSeries> {
  const res = await apiFetch<{ data: VisitorSeries }>('/analytics/visitors', {
    params: { range },
  });
  return res.data;
}
