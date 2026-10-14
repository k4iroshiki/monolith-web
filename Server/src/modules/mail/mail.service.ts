// =============================================================================
// KairoshiPortfolio — Mail Service (nodemailer / SMTP)
// =============================================================================
// Env yang dibaca (dari Server/.env):
//   SMTP_HOST   e.g. smtp.gmail.com
//   SMTP_PORT   e.g. 587 (STARTTLS) atau 465 (SSL)
//   SMTP_SECURE true jika port 465, false jika 587
//   SMTP_USER   alamat email pengirim / akun SMTP
//   SMTP_PASS   App Password Gmail (bukan password akun biasa)
//   SMTP_FROM   opsional, e.g. "Kairoshi <you@gmail.com>"
// =============================================================================

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter | null;
  private readonly from: string;

  constructor(private readonly config: ConfigService) {
    // Baca langsung dari process.env untuk menghindari masalah namespace resolution
    const host = process.env.SMTP_HOST ?? this.config.get<string>('smtp.host');
    const user = process.env.SMTP_USER ?? this.config.get<string>('smtp.user');
    const pass = process.env.SMTP_PASS ?? this.config.get<string>('smtp.pass');
    const port = Number(process.env.SMTP_PORT ?? this.config.get<number>('smtp.port') ?? 465);
    const secure = (process.env.SMTP_SECURE ?? String(this.config.get<boolean>('smtp.secure'))) === 'true';

    this.from = process.env.SMTP_FROM ?? this.config.get<string>('smtp.from') ?? user ?? 'no-reply@localhost';

    // DEBUG — hapus setelah masalah teridentifikasi
    this.logger.debug(`[SMTP DEBUG] host=${host} port=${port} secure=${secure} user=${user} pass_len=${pass?.length ?? 'undefined'} pass_defined=${pass !== undefined && pass !== null && pass !== ''}`);

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
      });
    } else {
      this.transporter = null;
      this.logger.warn('SMTP is not configured (MAIL_HOST / MAIL_USER / MAIL_PASS). Emails will not be sent.');
    }
  }

  async sendPasswordResetCode(to: string, code: string, ttlMinutes: number): Promise<void> {
    if (!this.transporter) {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('Mail transport is not configured');
      }
      // Hanya untuk development tanpa SMTP — jangan pernah aktif di production
      this.logger.warn(`[DEV ONLY] Password reset code for ${to}: ${code}`);
      return;
    }

    const subject = 'Your Kairoshi verification code';
    const text =
      `Your verification code is ${code}.\n` +
      `It expires in ${ttlMinutes} minutes.\n\n` +
      `If you did not request a password reset, you can ignore this email.`;

    // code & ttlMinutes dibuat server (angka saja), aman disisipkan ke HTML
    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:420px;margin:0 auto;padding:24px;">
        <p style="margin:0 0 16px;font-size:15px;color:#222;">Use this code to reset your Kairoshi admin password:</p>
        <p style="margin:0 0 16px;font-size:32px;letter-spacing:8px;font-weight:700;font-family:'Courier New',monospace;color:#E8741A;">${code}</p>
        <p style="margin:0 0 8px;font-size:13px;color:#555;">This code expires in ${ttlMinutes} minutes.</p>
        <p style="margin:0;font-size:13px;color:#555;">If you did not request this, you can safely ignore this email.</p>
      </div>`;

    await this.transporter.sendMail({ from: this.from, to, subject, text, html });
  }
}