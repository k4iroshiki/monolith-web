// =============================================================================
// KairoshiPortfolio — API Response Helper
// =============================================================================

import { ApiResponse, PaginationMeta } from '../interfaces';
import { API_MESSAGES } from '../constants';

export class ResponseHelper {
  static success<T>(
    data: T,
    message: string = API_MESSAGES.SUCCESS,
    statusCode = 200,
  ): ApiResponse<T> {
    return {
      success: true,
      statusCode,
      message,
      data,
      timestamp: new Date().toISOString(),
    };
  }

  static created<T>(
    data: T,
    message: string = API_MESSAGES.CREATED,
  ): ApiResponse<T> {
    return this.success(data, message, 201);
  }

  static paginated<T>(
    data: T[],
    meta: PaginationMeta,
    message: string = API_MESSAGES.SUCCESS,
  ): ApiResponse<T[]> {
    return {
      success: true,
      statusCode: 200,
      message,
      data,
      meta,
      timestamp: new Date().toISOString(),
    };
  }

  static buildPaginationMeta(
    total: number,
    page: number,
    limit: number,
  ): PaginationMeta {
    const totalPages = Math.ceil(total / limit);
    return {
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }
}
