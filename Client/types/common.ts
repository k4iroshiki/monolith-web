// ── Pagination ────────────────────────────────────────────────────────────────

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

// ── API Response ──────────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface ApiError {
  success: false;
  message: string;
  error: string;
  statusCode: number;
  timestamp: string;
}

// ── Status Badge (sesuai DESIGN-SYSTEM.md §2.2) ───────────────────────────────

export type StatusBadge =
  | "ACTIVE"
  | "COMPLETED"
  | "FEATURED"
  | "RESOLVED"
  | "ONGOING"
  | "ALERT"
  | "ARCHIVED";

// ── Intent (sesuai DESIGN-SYSTEM.md §2.1) ────────────────────────────────────

export type CardIntent = "development" | "design" | "reports";

// ── UI Helpers ────────────────────────────────────────────────────────────────

export type Size = "xs" | "sm" | "md" | "lg" | "xl";

export type Variant = "solid" | "outline" | "ghost" | "link";

export interface WithClassName {
  className?: string;
}

export interface WithChildren {
  children: React.ReactNode;
}

export interface WithOptionalChildren {
  children?: React.ReactNode;
}
