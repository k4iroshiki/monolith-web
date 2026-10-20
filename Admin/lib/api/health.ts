// =============================================================================
// KairoshiPortfolio Admin — Health API
// =============================================================================
// Fetch health status dari Server health endpoint.
// Dipakai di DashboardGrid untuk System health widget.

import { apiFetch } from './client';

export interface ServerHealthStatus {
  status: string;
  uptime: number;
  timestamp: string;
  version: string;
  environment: string;
  memory: {
    heapUsed: string;
    heapTotal: string;
    rss: string;
  };
}

export interface DatabaseHealthStatus {
  status: string;
  latency: string;
}

export interface HealthSnapshot {
  api: 'ACTIVE' | 'ALERT';
  database: 'ACTIVE' | 'ALERT';
  checkedAt: string;
}

/** Ambil health status dari Server (API + DB). */
export async function getHealthSnapshot(): Promise<HealthSnapshot> {
  const [apiRes, dbRes] = await Promise.allSettled([
    apiFetch<{ data: ServerHealthStatus }>('/health'),
    apiFetch<{ data: DatabaseHealthStatus }>('/health/db'),
  ]);

  const apiOk = apiRes.status === 'fulfilled' && apiRes.value.data?.status === 'ok';
  const dbOk = dbRes.status === 'fulfilled' && dbRes.value.data?.status === 'ok';

  return {
    api: apiOk ? 'ACTIVE' : 'ALERT',
    database: dbOk ? 'ACTIVE' : 'ALERT',
    checkedAt: new Date().toISOString(),
  };
}
