"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import type { CategoryCount, TagWithCount } from "@/types/post";
import { SearchBox } from "./SearchBox";
import { CategoryFilter } from "./CategoryFilter";
import { TagFilter } from "./TagFilter";
import styles from "./Filter.module.css";

export interface FilterSidebarProps {
  tags: TagWithCount[];
  categoryCounts: CategoryCount[];
  hideSearch?: boolean;
  onActionComplete?: () => void;
}

export type SortOptionValue = "publishedAt:desc" | "publishedAt:asc" | "title:asc";

export function FilterSidebar({
  tags,
  categoryCounts,
  hideSearch = false,
  onActionComplete,
}: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useOracleTranslation();

  const [searchInput, setSearchInput] = useState(searchParams.get("search") ?? "");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSearchInput(searchParams.get("search") ?? "");
  }, [searchParams]);

  const updateUrl = useCallback(
    (changes: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());

      for (const [key, value] of Object.entries(changes)) {
        if (value === undefined || value === "") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      }

      if (!("page" in changes)) {
        params.delete("page");
      }

      const qs = params.toString();
      router.push(qs ? `/articles?${qs}` : "/articles", { scroll: false });
    },
    [router, searchParams],
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchInput(value);
      if (debounceRef.current) clearTimeout(debounceRef.current);

      debounceRef.current = setTimeout(() => {
        updateUrl({ search: value.trim() || undefined });
      }, 380);
    },
    [updateUrl],
  );

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const handleCategorySelect = useCallback(
    (id: string) => {
      const current = searchParams.get("category");
      updateUrl({ category: current === id ? undefined : id });
      onActionComplete?.();
    },
    [onActionComplete, searchParams, updateUrl],
  );

  const handleTagToggle = useCallback(
    (tagSlug: string) => {
      const current = searchParams.get("tags");
      const currentTags = current ? current.split(",").filter(Boolean) : [];
      const nextTags = currentTags.includes(tagSlug)
        ? currentTags.filter((item) => item !== tagSlug)
        : [...currentTags, tagSlug];

      updateUrl({ tags: nextTags.length ? nextTags.join(",") : undefined });
    },
    [searchParams, updateUrl],
  );

  const handleSortChange = useCallback(
    (value: SortOptionValue) => {
      if (value === "publishedAt:desc") {
        updateUrl({ sortBy: undefined, sortOrder: undefined });
      } else {
        const [sortBy, sortOrder] = value.split(":");
        updateUrl({ sortBy, sortOrder });
      }
      onActionComplete?.();
    },
    [onActionComplete, updateUrl],
  );

  const handleReset = useCallback(() => {
    setSearchInput("");
    router.push("/articles", { scroll: false });
    onActionComplete?.();
  }, [onActionComplete, router]);

  const selectedCategory = searchParams.get("category") ?? undefined;
  const selectedTags = searchParams.get("tags")?.split(",").filter(Boolean) ?? [];
  const currentSortBy = searchParams.get("sortBy") ?? "publishedAt";
  const currentSortOrder = searchParams.get("sortOrder") ?? "desc";
  const currentSort = `${currentSortBy}:${currentSortOrder}` as SortOptionValue;

  const hasActiveFilters = Boolean(
    selectedCategory ||
      selectedTags.length > 0 ||
      searchParams.get("search") ||
      (currentSort !== "publishedAt:desc"),
  );

  const categoryItems = categoryCounts.map((item) => ({
    id: item.id,
    label:
      item.id === "development"
        ? t.articles.categoryDevelopment
        : t.articles.categoryCreativity,
    count: item.count,
  }));

  const tagItems = tags.map((tag) => ({
    id: tag.slug,
    label: tag.label,
    count: tag.count,
  }));

  const sortOptions: { value: SortOptionValue; label: string }[] = [
    { value: "publishedAt:desc", label: t.articles.sortNewest },
    { value: "publishedAt:asc", label: t.articles.sortOldest },
    { value: "title:asc", label: t.articles.sortTitleAsc },
  ];

  return (
    <div className={styles.sidebarRoot}>
      {!hideSearch && (
        <SearchBox value={searchInput} onChange={handleSearchChange} />
      )}

      <CategoryFilter
        categories={categoryItems}
        selectedCategory={selectedCategory}
        onSelect={handleCategorySelect}
      />

      <TagFilter
        tags={tagItems}
        selectedTags={selectedTags}
        onToggle={handleTagToggle}
      />

      <section className={styles.filterSection} aria-labelledby="filter-sort-heading">
        <h3 id="filter-sort-heading" className={`${styles.sectionHeading} font-mono`}>
          {t.articles.sortHeading}
        </h3>
        <div className={styles.sortList}>
          {sortOptions.map((opt) => {
            const isActive = currentSort === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                className={`${styles.sortBtn} ${isActive ? styles.active : ""}`}
                onClick={() => handleSortChange(opt.value)}
                aria-pressed={isActive}
              >
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {hasActiveFilters && (
        <button
          type="button"
          className={`${styles.resetBtn} font-mono`}
          onClick={handleReset}
        >
          <RotateCcw size={13} aria-hidden="true" />
          <span>{t.articles.resetFilters}</span>
        </button>
      )}
    </div>
  );
}
