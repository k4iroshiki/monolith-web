"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./Pagination.module.css";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath?: string;
  onPageChange?: (page: number) => void;
}

export function Pagination({
  currentPage,
  totalPages,
  basePath = "/articles",
  onPageChange,
}: PaginationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useOracleTranslation();

  if (totalPages <= 1) return null;

  const handlePage = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;

    if (onPageChange) {
      onPageChange(page);
      return;
    }

    const params = new URLSearchParams(searchParams.toString());
    if (page === 1) {
      params.delete("page");
    } else {
      params.set("page", String(page));
    }

    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath, { scroll: true });
  };

  return (
    <nav className={styles.pagination} aria-label={t.articles.paginationAria}>
      <button
        type="button"
        className={styles.navBtn}
        disabled={currentPage <= 1}
        onClick={() => handlePage(currentPage - 1)}
        aria-label={t.articles.paginationPrev}
      >
        <ChevronLeft size={16} aria-hidden="true" />
      </button>

      <div className={styles.pages}>
        {Array.from({ length: totalPages }).map((_, i) => {
          const page = i + 1;
          const isCurrent = currentPage === page;
          return (
            <button
              key={page}
              type="button"
              className={`${styles.pageItem} ${isCurrent ? styles.active : ""} font-mono`}
              onClick={() => handlePage(page)}
              aria-current={isCurrent ? "page" : undefined}
              aria-label={`${t.articles.paginationPage} ${page}`}
            >
              {String(page).padStart(2, "0")}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className={styles.navBtn}
        disabled={currentPage >= totalPages}
        onClick={() => handlePage(currentPage + 1)}
        aria-label={t.articles.paginationNext}
      >
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  );
}
