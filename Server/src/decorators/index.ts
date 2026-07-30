// =============================================================================
// KairoshiPortfolio — Custom Decorators
// =============================================================================

import {
  createParamDecorator,
  ExecutionContext,
  SetMetadata,
} from '@nestjs/common';
import { applyDecorators } from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';

// ── Metadata keys ─────────────────────────────────────────────────────────────
export const IS_PUBLIC_KEY = 'isPublic';
export const ROLES_KEY = 'roles';

// ── @Public() — skip JWT auth ─────────────────────────────────────────────────
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

// ── @Roles(...roles) — require role ──────────────────────────────────────────
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

// ── @CurrentUser() — inject user from request ─────────────────────────────────
export const CurrentUser = createParamDecorator(
  (data: keyof any | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;
    return data ? user?.[data] : user;
  },
);

// ── @ApiPaginationQuery() — swagger pagination params ────────────────────────
export const ApiPaginationQuery = () =>
  applyDecorators(
    ApiQuery({ name: 'page', required: false, type: Number, example: 1 }),
    ApiQuery({ name: 'limit', required: false, type: Number, example: 10 }),
    ApiQuery({ name: 'search', required: false, type: String }),
    ApiQuery({
      name: 'sortBy',
      required: false,
      type: String,
      example: 'createdAt',
    }),
    ApiQuery({
      name: 'sortOrder',
      required: false,
      enum: ['asc', 'desc'],
      example: 'desc',
    }),
  );
