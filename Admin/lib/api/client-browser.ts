// =============================================================================
// KairoshiPortfolio Admin — API Client (Browser)
// =============================================================================
// Versi client.ts yang aman untuk Client Components ('use client').
// Tidak menggunakan next/headers — token dikirim lewat route handler /api/token.
// Dipakai untuk mutasi (create, update, delete) dari form components.

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';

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

/** Ambil token dari route handler internal — cookie tetap HTTP-only, tidak expose ke JS */
async function getToken(): Promise<string | null> {
  try {
    const res = await fetch('/api/token');
    if (!res.ok) return null;
    const { token } = await res.json();
    return token ?? null;
  } catch {
    return null;
  }
}

export async function apiFetchBrowser<T>(
  path: string,
  options: FetchOptions = {},
): Promise<T> {
  const { params, ...fetchOptions } = options;
  const url = buildUrl(path, params);
  const token = await getToken();

  const res = await fetch(url, {
    ...fetchOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...fetchOptions.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    // Sertakan detail errors dari class-validator kalau ada
    const detail = Array.isArray(error?.errors)
      ? `\n${(error.errors as string[]).join('\n')}`
      : '';
    throw new Error((error?.message ?? `API error: ${res.status}`) + detail);
  }

  const data = await res.json();
  return data as T;
}

/** Upload file (multipart/form-data) — untuk cover image */
export async function uploadImageBrowser(file: File): Promise<{ url: string; publicId: string }> {
  const token = await getToken();

  const formData = new FormData();
  formData.append('file', file);

  // Timeout 60s — file max 5MB, 60s cukup bahkan di koneksi lambat.
  // AbortController memastikan fetch tidak gantung selamanya kalau Server hang.
  const controller = new AbortController();
  const timeoutMs = 60_000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let res: Response;
  try {
    res = await fetch(`${API_URL}/upload/image`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        // Content-Type TIDAK di-set — browser otomatis set multipart boundary
      },
      body: formData,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(`Upload timed out after ${timeoutMs / 1000}s`);
    }
    throw new Error('Network error during upload');
  } finally {
    clearTimeout(timeoutId);
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error?.message ?? `Upload failed: ${res.status}`);
  }

  const json = await res.json();
  return { url: json.data.url, publicId: json.data.publicId };
}
