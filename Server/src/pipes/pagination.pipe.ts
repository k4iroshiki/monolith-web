// =============================================================================
// KairoshiPortfolio — Pagination Pipe
// =============================================================================
// Parse dan normalize query params untuk pagination.
// =============================================================================

import { Injectable, PipeTransform } from '@nestjs/common';
import { PaginationQuery } from '@/common/interfaces';

@Injectable()
export class PaginationPipe implements PipeTransform {
  transform(query: PaginationQuery): Required<PaginationQuery> {
    return {
      page: Math.max(1, Number(query.page) || 1),
      limit: Math.min(100, Math.max(1, Number(query.limit) || 10)),
      search: query.search?.trim() || '',
      sortBy: query.sortBy || 'createdAt',
      sortOrder: query.sortOrder === 'asc' ? 'asc' : 'desc',
    };
  }
}
