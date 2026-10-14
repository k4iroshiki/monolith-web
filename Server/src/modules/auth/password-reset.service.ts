// =============================================================================
// KairoshiPortfolio — Password Reset Service
// =============================================================================
// Alur: requestCode → verifyCode (dapat resetToken) → resetPassword
//
// State disimpan di cache (Redis) dengan TTL, jadi TIDAK perlu migrasi Prisma:
//   pwreset:code:{userId}   { hash, attempts, expiresAt }   TTL 10 menit
//   pwreset:token:{sha256}  userId                          TTL 10 menit, sekali pakai
//   pwreset:cd:{emailHash}  cooldown antar permintaan kode
//   pwreset:win:{emailHash} { count, resetAt }  batas permintaan per jam
// =============================================================================

import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import * as bcrypt from 'bcryptjs';
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'crypto';
import { PrismaService } from '@/config/database';
import { MailService } from '../mail/mail.service';
import { AuthService } from './auth.service';

const PREFIX = 'pwreset:';
const CODE_TTL_MS = 10 * 60 * 1000;
const TOKEN_TTL_MS = 10 * 60 * 1000;
const REQUEST_COOLDOWN_MS = 50 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const MAX_REQUESTS_PER_HOUR = 10;
const MAX_VERIFY_ATTEMPTS = 10;

interface CodeEntry {
  hash: string;
  attempts: number;
  expiresAt: number;
}

interface RequestWindow {
  count: number;
  resetAt: number;
}

@Injectable()
export class PasswordResetService {
  private readonly logger = new Logger(PasswordResetService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly mail: MailService,
    private readonly authService: AuthService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  // ── 1. Request code ────────────────────────────────────────────────────────
  /**
   * Selalu selesai tanpa error untuk email yang tidak terdaftar, supaya
   * tidak bisa dipakai menebak email admin (cooldown & limit berlaku sama).
   */
  async requestCode(rawEmail: string): Promise<void> {
    const email = this.normalize(rawEmail);
    const emailKey = this.sha256(email);
    const cooldownKey = `${PREFIX}cd:${emailKey}`;
    const windowKey = `${PREFIX}win:${emailKey}`;

    if (await this.cache.get(cooldownKey)) {
      throw this.tooMany('Please wait a moment before requesting another code.');
    }

    const now = Date.now();
    const stored = await this.cache.get<RequestWindow>(windowKey);
    const win: RequestWindow = stored && stored.resetAt > now ? stored : { count: 0, resetAt: now + HOUR_MS };
    if (win.count >= MAX_REQUESTS_PER_HOUR) {
      throw this.tooMany('Too many requests. Try again later.');
    }
    await this.cache.set(windowKey, { count: win.count + 1, resetAt: win.resetAt }, win.resetAt - now);
    await this.cache.set(cooldownKey, 1, REQUEST_COOLDOWN_MS);

    const user = await this.findUserByEmail(email);
    if (!user) return;

    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    const entry: CodeEntry = {
      hash: this.signCode(user.id, code),
      attempts: 0,
      expiresAt: now + CODE_TTL_MS,
    };
    // Menimpa kode lama → kode sebelumnya otomatis tidak berlaku
    await this.cache.set(`${PREFIX}code:${user.id}`, entry, CODE_TTL_MS);

    // Tidak di-await agar waktu respons sama untuk email terdaftar / tidak.
    // Jika gagal kirim, cek log server.
    this.mail
      .sendPasswordResetCode(user.email, code, CODE_TTL_MS / 60000)
      .catch((err: unknown) =>
        this.logger.error(`Failed to send reset code email: ${err instanceof Error ? err.message : String(err)}`),
      );
  }

  // ── 2. Verify code ─────────────────────────────────────────────────────────
  async verifyCode(rawEmail: string, code: string): Promise<{ resetToken: string }> {
    const invalid = () => new BadRequestException('Invalid or expired code');

    const user = await this.findUserByEmail(this.normalize(rawEmail));
    if (!user) throw invalid();

    const codeKey = `${PREFIX}code:${user.id}`;
    const entry = await this.cache.get<CodeEntry>(codeKey);
    if (!entry || entry.expiresAt <= Date.now()) throw invalid();

    if (entry.attempts >= MAX_VERIFY_ATTEMPTS) {
      await this.cache.del(codeKey);
      throw this.tooMany('Too many attempts. Request a new code.');
    }

    if (!this.safeEqual(entry.hash, this.signCode(user.id, code))) {
      const attempts = entry.attempts + 1;
      if (attempts >= MAX_VERIFY_ATTEMPTS) {
        await this.cache.del(codeKey);
      } else {
        await this.cache.set(codeKey, { ...entry, attempts }, entry.expiresAt - Date.now());
      }
      throw invalid();
    }

    // Kode benar → sekali pakai
    await this.cache.del(codeKey);

    const resetToken = randomBytes(32).toString('hex'); // 64 karakter hex
    await this.cache.set(`${PREFIX}token:${this.sha256(resetToken)}`, user.id, TOKEN_TTL_MS);

    return { resetToken };
  }

  // ── 3. Reset password ──────────────────────────────────────────────────────
  async resetPassword(resetToken: string, newPassword: string): Promise<void> {
    const tokenKey = `${PREFIX}token:${this.sha256(resetToken)}`;
    const userId = await this.cache.get<string>(tokenKey);
    if (!userId) throw new UnauthorizedException('Reset session expired');

    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
    if (!user) {
      await this.cache.del(tokenKey);
      throw new UnauthorizedException('Reset session expired');
    }

    const hashed = await bcrypt.hash(newPassword, 12);
    await this.prisma.user.update({ where: { id: userId }, data: { password: hashed } });

    // Token & kode sisa tidak boleh dipakai lagi
    await this.cache.del(tokenKey);
    await this.cache.del(`${PREFIX}code:${userId}`);

    // Cabut refresh token → semua sesi harus login ulang
    await this.authService.logout(userId);
  }

  // ── Helpers ────────────────────────────────────────────────────────────────
  private normalize(email: string): string {
    return email.trim().toLowerCase();
  }

  private findUserByEmail(email: string) {
    return this.prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
      select: { id: true, email: true },
    });
  }

  private sha256(value: string): string {
    return createHash('sha256').update(value).digest('hex');
  }

  /** HMAC dengan secret server: hash kode 6 digit tidak bisa di-brute-force offline bila cache bocor. */
  private signCode(userId: string, code: string): string {
    const secret = this.config.get<string>('jwt.secret');
    if (!secret) throw new Error('JWT secret is not configured');
    return createHmac('sha256', secret).update(`${userId}:${code}`).digest('hex');
  }

  private safeEqual(a: string, b: string): boolean {
    const bufA = Buffer.from(a, 'hex');
    const bufB = Buffer.from(b, 'hex');
    return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
  }

  private tooMany(message: string): HttpException {
    return new HttpException(message, HttpStatus.TOO_MANY_REQUESTS);
  }
}