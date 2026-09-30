// =============================================================================
// KairoshiPortfolio Blog — API Client
// =============================================================================
// Base fetch wrapper ke Server API.
// Dipakai oleh semua fungsi di lib/api/*.ts
// Server-side safe (tidak pakai browser API).

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api';

interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean | string[] | undefined>;
}

function buildUrl(path: string, params?: FetchOptions['params']): string {
  const url = new URL(`${API_URL}${path}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      if (Array.isArray(value)) {
        // tags[]=nextjs&tags[]=react → tags=nextjs,react (sesuai PostQueryDto)
        url.searchParams.set(key, value.join(','));
      } else {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
}

export async function apiFetch<T>(
  path: string,
  options: FetchOptions = {},
): Promise<T> {
  const { params, ...fetchOptions } = options;
  const url = buildUrl(path, params);

  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    },
    ...fetchOptions,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error?.message ?? `API error: ${res.status}`);
  }

  const data = await res.json();
  return data as T;
}
