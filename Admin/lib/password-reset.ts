"use server";

/**
 * Server actions untuk alur lupa password:
 *   1. requestResetCodeAction  → kirim kode 6 digit ke email
 *   2. verifyResetCodeAction   → tukar kode dengan resetToken berumur pendek
 *   3. resetPasswordAction     → set password baru memakai resetToken
 *
 * ASUMSI kontrak backend (NestJS) — sesuaikan path/response bila berbeda:
 *   POST /auth/password/forgot  { email }                 → 204 (selalu, walau email tidak terdaftar)
 *   POST /auth/password/verify  { email, code }           → 200 { resetToken } | 400/401 kode salah/kedaluwarsa | 429
 *   POST /auth/password/reset   { resetToken, password }  → 204 | 400/401 token kedaluwarsa
 */

export interface RequestCodeState {
  ok?: boolean;
  error?: string;
  /** Dikembalikan juga saat error agar input email tidak hilang setelah form di-reset */
  email?: string;
}

export interface VerifyCodeState {
  ok?: boolean;
  error?: string;
  resetToken?: string;
}

export interface ResetPasswordState {
  ok?: boolean;
  error?: string;
  /** true → token habis, UI kembali ke langkah awal */
  expired?: boolean;
}

const API_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL;
const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_LENGTH = 72; // batas bcrypt, sama dengan ResetPasswordDto
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function callApi(path: string, body: unknown): Promise<Response | null> {
  if (!API_URL) return null;
  try {
    return await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    return null;
  }
}

/* ─── 1. Request code ────────────────────────────────────────────────────── */

export async function requestResetCodeAction(
  _prev: RequestCodeState,
  formData: FormData,
): Promise<RequestCodeState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!EMAIL_RE.test(email)) {
    return { error: "Enter a valid email address.", email };
  }

  const res = await callApi("/auth/password/forgot", { email });

  if (!res) return { error: "Could not reach the server. Try again.", email };
  if (res.status === 429) return { error: "Too many requests. Wait a few minutes and try again.", email };
  if (!res.ok) return { error: "Could not send the code right now. Try again later.", email };

  // Sengaja tidak membedakan email terdaftar / tidak (cegah user enumeration)
  return { ok: true, email };
}

/* ─── 2. Verify code ─────────────────────────────────────────────────────── */

export async function verifyResetCodeAction(
  _prev: VerifyCodeState,
  formData: FormData,
): Promise<VerifyCodeState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const code = String(formData.get("code") ?? "").trim();

  if (!/^\d{6}$/.test(code)) {
    return { error: "Enter the 6-digit code from your email." };
  }

  const res = await callApi("/auth/password/verify", { email, code });

  if (!res) return { error: "Could not reach the server. Try again." };
  if (res.status === 429) return { error: "Too many attempts. Request a new code." };
  if (res.status >= 500) return { error: "Verification failed. Try again later." };
  if (!res.ok) return { error: "Invalid or expired code." };

  try {
    const body = (await res.json()) as {
      resetToken?: unknown;
      data?: { resetToken?: unknown };
    };
    // Mendukung respons berbungkus ({ data: { resetToken } }) maupun polos
    const token = body.data?.resetToken ?? body.resetToken;
    if (typeof token !== "string" || !token) {
      return { error: "Verification failed. Try again later." };
    }
    return { ok: true, resetToken: token };
  } catch {
    return { error: "Verification failed. Try again later." };
  }
}

/* ─── 3. Reset password ──────────────────────────────────────────────────── */

export async function resetPasswordAction(
  _prev: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const resetToken = String(formData.get("resetToken") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (!resetToken) return { error: "Reset session expired. Start over.", expired: true };
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { error: `Use at least ${MIN_PASSWORD_LENGTH} characters.` };
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return { error: `Use at most ${MAX_PASSWORD_LENGTH} characters.` };
  }
  if (password !== confirm) return { error: "Passwords do not match." };

  const res = await callApi("/auth/password/reset", { resetToken, password });

  if (!res) return { error: "Could not reach the server. Try again." };
  if (res.status === 400 || res.status === 401) {
    return { error: "Reset session expired. Start over.", expired: true };
  }
  if (!res.ok) return { error: "Could not update the password. Try again later." };

  return { ok: true };
}