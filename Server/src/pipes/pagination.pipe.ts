// =============================================================================
// KairoshiPortfolio — Pagination Pipe
// =============================================================================
// Parse dan normalize query params untuk pagination.
//
// PENTING: pipe ini hanya menormalisasi field pagination standar.
// Field domain-specific yang ditambahkan oleh tiap DTO (category, tags,
// featured, status, dll) di-spread kembali apa adanya agar tidak hilang.
// Validasi dan transformasi field domain-specific ditangani oleh
// class-validator / class-transformer di DTO masing-masing.
// =============================================================================

import { Injectable, PipeTransform } from '@nestjs/common';
import { PaginationQuery } from '@/common/interfaces';

@Injectable()
export class PaginationPipe implements PipeTransform {
  transform(query: PaginationQuery & Record<string, unknown>): Required<PaginationQuery> & Record<string, unknown> {
    // Pisahkan field pagination dari field domain-specific
    const { page, limit, search, sortBy, sortOrder, ...rest } = query;

    return {
      // Normalize field pagination
      page: Math.max(1, Number(page) || 1),
      limit: Math.min(100, Math.max(1, Number(limit) || 10)),
      search: (search as string | undefined)?.trim() || '',
      sortBy: (sortBy as string | undefined) || 'createdAt',
      sortOrder: (sortOrder as string | undefined) === 'asc' ? 'asc' : 'desc',
      // Pass-through semua field lain (category, tags, featured, status, dll)
      // agar tidak dibuang sebelum sampai ke service
      ...rest,
    };
  }
}
