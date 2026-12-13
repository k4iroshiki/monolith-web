"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import type { TagWithCount } from "@/types/post";
import { ActiveFilters, type ActiveFilterItem } from "./ActiveFilters";

export interface ActiveFiltersBarProps {
  tags: TagWithCount[];
  totalResults?: number;
}

export function ActiveFiltersBar({ tags, totalResults }: ActiveFiltersBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useOracleTranslation();

  const filters = useMemo<ActiveFilterItem[]>(() => {
    const result: ActiveFilterItem[] = [];

    const category = searchParams.get("category");
    if (category) {
      const catLabel =
        category.toLowerCase() === "development"
          ? t.articles.categoryDevelopment
          : category.toLowerCase() === "creativity"
            ? t.articles.categoryCreativity
            : category;
      result.push({
        id: `category:${category}`,
        label: catLabel,
        type: "category",
      });
    }

    const tagSlugs = searchParams.get("tags")?.split(",").filter(Boolean) ?? [];
    for (const slug of tagSlugs) {
      const tag = tags.find((item) => item.slug === slug);
      result.push({
        id: `tag:${slug}`,
        label: `#${tag?.label ?? slug}`,
        type: "tag",
      });
    }

    const search = searchParams.get("search");
    if (search) {
      result.push({
        id: `search:${search}`,
        label: `"${search}"`,
        type: "search",
      });
    }

    const sortBy = searchParams.get("sortBy");
    const sortOrder = searchParams.get("sortOrder");
    if (sortBy || sortOrder) {
      const key = `${sortBy ?? "publishedAt"}:${sortOrder ?? "desc"}`;
      if (key !== "publishedAt:desc") {
        const sortLabel =
          key === "publishedAt:asc"
            ? t.articles.sortOldest
            : key === "title:asc"
              ? t.articles.sortTitleAsc
              : key;
        result.push({
          id: `sort:${key}`,
          label: sortLabel,
          type: "sort",
        });
      }
    }

    return result;
  }, [searchParams, t.articles, tags]);

  const handleRemove = useCallback(
    (id: string) => {
      const [type, ...rest] = id.split(":");
      const value = rest.join(":");
      const params = new URLSearchParams(searchParams.toString());

      if (type === "category") {
        params.delete("category");
      } else if (type === "tag") {
        const current = params.get("tags")?.split(",").filter(Boolean) ?? [];
        const next = current.filter((item) => item !== value);
        if (next.length) {
          params.set("tags", next.join(","));
        } else {
          params.delete("tags");
        }
      } else if (type === "search") {
        params.delete("search");
      } else if (type === "sort") {
        params.delete("sortBy");
        params.delete("sortOrder");
      }

      params.delete("page");
      const qs = params.toString();
      router.push(qs ? `/articles?${qs}` : "/articles", { scroll: false });
    },
    [router, searchParams],
  );

  const handleClearAll = useCallback(() => {
    router.push("/articles", { scroll: false });
  }, [router]);

  return (
    <ActiveFilters
      filters={filters}
      totalResults={totalResults}
      onRemove={handleRemove}
      onClearAll={handleClearAll}
    />
  );
}
