// =============================================================================
// KairoshiPortfolio — Client IP Resolver
// =============================================================================
// Server selalu berada di belakang Nginx. X-Real-IP di-set nginx dari
// $remote_addr (menimpa header klien), sehingga jadi sumber paling tepercaya.
// X-Forwarded-For hanya fallback karena token pertamanya bisa di-spoof klien.

import { Request } from 'express';

function firstHeader(req: Request, name: string): string | undefined {
  const value = req.headers[name];
  if (Array.isArray(value)) return value[0];
  return value;
}

export function resolveClientIp(req: Request): string | undefined {
  const realIp = firstHeader(req, 'x-real-ip')?.trim();
  const forwarded = firstHeader(req, 'x-forwarded-for')?.split(',')[0]?.trim();
  const ip = realIp || forwarded || req.ip || req.socket?.remoteAddress;

  if (!ip) return undefined;
  return ip.replace(/^::ffff:/, '');
}
