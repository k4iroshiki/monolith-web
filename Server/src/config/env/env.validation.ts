// =============================================================================
// KairoshiPortfolio — Environment Validation Schema (Joi)
// =============================================================================

import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  // ── App ──────────────────────────────────────────────────────────────────
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(5000),
  HOST: Joi.string().default('localhost'),
  API_PREFIX: Joi.string().default('api'),
  API_VERSION: Joi.string().default('v1'),

  // ── Database ─────────────────────────────────────────────────────────────
  DATABASE_URL: Joi.string().uri().required(),

  // ── Redis ─────────────────────────────────────────────────────────────────
  REDIS_HOST: Joi.string().default('localhost'),
  REDIS_PORT: Joi.number().default(6379),
  REDIS_PASSWORD: Joi.string().allow('').optional(),
  REDIS_TTL: Joi.number().default(86400),

  // ── JWT ───────────────────────────────────────────────────────────────────
  JWT_SECRET: Joi.string().min(16).required(),
  JWT_EXPIRES_IN: Joi.string().default('7d'),
  JWT_REFRESH_SECRET: Joi.string().min(16).required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('30d'),

  // ── CORS ──────────────────────────────────────────────────────────────────
  CORS_ORIGIN: Joi.string().default('http://localhost:3000'),

  // ── SMTP ──────────────────────────────────────────────────────────────────
  SMTP_HOST: Joi.string().default('smtp.gmail.com'),
  SMTP_PORT: Joi.number().default(587),
  SMTP_SECURE: Joi.boolean().default(false),
  SMTP_USER: Joi.string().allow('').optional(),
  SMTP_PASS: Joi.string().allow('').optional(),
  SMTP_FROM: Joi.string().allow('').optional(),

  // ── Cloudinary ────────────────────────────────────────────────────────────
  CLOUDINARY_CLOUD_NAME: Joi.string().allow('').optional(),
  CLOUDINARY_API_KEY: Joi.string().allow('').optional(),
  CLOUDINARY_API_SECRET: Joi.string().allow('').optional(),

  // ── Throttle ──────────────────────────────────────────────────────────────
  THROTTLE_TTL: Joi.number().default(60000),
  THROTTLE_LIMIT: Joi.number().default(100),

  // ── Admin ─────────────────────────────────────────────────────────────────
  ADMIN_EMAIL: Joi.string().email().optional(),
  ADMIN_PASSWORD: Joi.string().allow('').optional(),

  // ── Analytics (unique daily visitors) ──────────────────────────────────────
  ANALYTICS_SALT_SECRET: Joi.string().min(16).required(),
  ANALYTICS_TIMEZONE: Joi.string().default('UTC'),
  ANALYTICS_EXCLUDED_IPS: Joi.string().allow('').optional(),

  // ── Blog On-Demand Revalidation ───────────────────────────────────────────
  BLOG_REVALIDATE_URL: Joi.string().uri().optional().allow(''),
  BLOG_REVALIDATE_SECRET: Joi.string().optional().allow(''),
});
