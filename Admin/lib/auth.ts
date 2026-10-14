/**
 * Admin Auth Utilities
 * ─────────────────────────────────────────────────────────────────
 * Session cookie stores the REAL JWT issued by Server (KairoshiPortfolio API).
 * Server is the source of truth for credential validation — this file
 * never checks passwords itself, it only stores/reads the token.
 * All server-side only — never imported on the client.
 */

import { cookies } from "next/headers";

const SESSION_COOKIE = "krs_admin_session";
const API_URL = process.env.API_URL ?? "http://localhost:5000/api/v1";

type LoginResponse = {
  success: boolean;
  message: string;
  data?: {
    accessToken: string;
    refreshToken: string;
    expiresIn: string;
  };
};

/** Call Server's /auth/login endpoint with email + password */
export async function loginWithServer(
  email: string,
  password: string
): Promise<{ ok: true } | { ok: false; message: string }> {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });

  const json: LoginResponse = await res.json();

  if (!res.ok || !json.success || !json.data) {
    return { ok: false, message: json.message ?? "Login failed" };
  }

  await setSession(json.data.accessToken, json.data.refreshToken);
  return { ok: true };
}

/** Set the session cookie with the real access + refresh token from Server */
async function setSession(accessToken: string, refreshToken: string): Promise<void> {
  const cookieStore = await cookies();

  // Access token — mirrors Server's expiresIn (7d), used for API calls
  cookieStore.set(SESSION_COOKIE, accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days, matches Server jwt.expiresIn
    path: "/",
  });

  // Refresh token — longer lived, only used to obtain new access tokens
  cookieStore.set("krs_admin_refresh", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30, // 30 days, matches Server jwt.refreshExpiresIn
    path: "/",
  });
}

/** Destroy the session (call on logout) */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, "", { httpOnly: true, maxAge: 0, path: "/" });
  cookieStore.set("krs_admin_refresh", "", { httpOnly: true, maxAge: 0, path: "/" });
}

/** Check if the current request has a session cookie present */
export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  return Boolean(cookieStore.get(SESSION_COOKIE)?.value);
}

/** Get the raw access token, e.g. to attach as Bearer header for other API calls */
export async function getAccessToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE)?.value ?? null;
}

/** Decode JWT payload dan return email + role tanpa verifikasi signature (server-side only) */
export async function getSessionUser(): Promise<{ email: string; role: string } | null> {
  const token = await getAccessToken();
  if (!token) return null;

  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf-8'));
    return {
      email: payload.email ?? '',
      role: payload.role ?? '',
    };
  } catch {
    return null;
  }
}