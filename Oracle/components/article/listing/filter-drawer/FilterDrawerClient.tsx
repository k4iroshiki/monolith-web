"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CategoryCount, TagWithCount } from "@/types/post";
import { FilterDrawer } from "./FilterDrawer";
import { FilterSidebar } from "../article-filter/FilterSidebar";
import { SearchBox } from "../article-filter/SearchBox";
import styles from "./FilterDrawer.module.css";

export interface FilterDrawerClientProps {
  tags: TagWithCount[];
  categoryCounts: CategoryCount[];
}

export function FilterDrawerClient({
  tags,
  categoryCounts,
}: FilterDrawerClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchInput, setSearchInput] = useState(searchParams.get("search") ?? "");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSearchInput(searchParams.get("search") ?? "");
  }, [searchParams]);

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchInput(value);
      if (debounceRef.current) clearTimeout(debounceRef.current);

      debounceRef.current = setTimeout(() => {
        const params = new URLSearchParams(searchParams.toString());
        if (value.trim()) {
          params.set("search", value.trim());
        } else {
          params.delete("search");
        }
        params.delete("page");
        const qs = params.toString();
        router.push(qs ? `/articles?${qs}` : "/articles", { scroll: false });
      }, 380);
    },
    [router, searchParams],
  );

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const activeCount =
    (searchParams.get("category") ? 1 : 0) +
    (searchParams.get("tags")?.split(",").filter(Boolean).length ?? 0) +
    (searchParams.get("sortBy") || searchParams.get("sortOrder") ? 1 : 0);

  return (
    <div className={styles.mobileBar}>
      <div className={styles.mobileSearch}>
        <SearchBox value={searchInput} onChange={handleSearchChange} />
      </div>
      <FilterDrawer activeCount={activeCount}>
        {(closeDrawer) => (
          <FilterSidebar
            tags={tags}
            categoryCounts={categoryCounts}
            hideSearch
            onActionComplete={closeDrawer}
          />
        )}
      </FilterDrawer>
    </div>
  );
}
