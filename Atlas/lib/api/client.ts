// =============================================================================
// KairoshiPortfolio Admin — API Client
// =============================================================================
// Server-side only. Otomatis attach Authorization header dari session cookie.

import { cookies } from 'next/headers';

const API_URL = process.env.API_URL ?? 'http://localhost:5000/api/v1';
const SESSION_COOKIE = 'krs_admin_session';

interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean | string[] | undefined>;
}

function buildUrl(path: string, params?: FetchOptions['params']): string {
  const url = new URL(`${API_URL}${path}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      if (Array.isArray(value)) {
        url.searchParams.set(key, value.join(','));
      } else {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return url.toString();
}

/** Fetch dengan Bearer token dari session cookie — untuk Server Components & Server Actions */
export async function apiFetch<T>(
  path: string,
  options: FetchOptions = {},
): Promise<T> {
  const { params, ...fetchOptions } = options;
  const url = buildUrl(path, params);

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  const res = await fetch(url, {
    ...fetchOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...fetchOptions.headers,
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error?.message ?? `API error: ${res.status}`);
  }

  const data = await res.json();
  return data as T;
}
