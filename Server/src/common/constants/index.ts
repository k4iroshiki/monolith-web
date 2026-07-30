// =============================================================================
// KairoshiPortfolio — Common Constants
// =============================================================================

export const APP_NAME = 'KairoshiPortfolio';

export const API_MESSAGES = {
  SUCCESS: 'Success',
  CREATED: 'Created successfully',
  UPDATED: 'Updated successfully',
  DELETED: 'Deleted successfully',
  NOT_FOUND: 'Resource not found',
  UNAUTHORIZED: 'Unauthorized',
  FORBIDDEN: 'Forbidden',
  BAD_REQUEST: 'Bad request',
  CONFLICT: 'Resource already exists',
  INTERNAL_ERROR: 'Internal server error',
  VALIDATION_ERROR: 'Validation failed',
  TOO_MANY_REQUESTS: 'Too many requests, please try again later',
} as const;

export const CACHE_KEYS = {
  PROJECTS: 'projects',
  PROJECT: (id: string) => `project:${id}`,
  PROJECT_SLUG: (slug: string) => `project:slug:${slug}`,
  CONTACTS: 'contacts',
} as const;

export const CACHE_TTL = {
  SHORT: 60,       // 1 minute
  MEDIUM: 300,     // 5 minutes
  LONG: 3600,      // 1 hour
  DAY: 86400,      // 24 hours
} as const;

export const ROLES = {
  ADMIN: 'ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
} as const;
