"use client";

import { Search, X } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./Filter.module.css";

interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBox({ value, onChange }: SearchBoxProps) {
  const { t } = useOracleTranslation();

  return (
    <div className={styles.searchBox}>
      <Search size={15} className={styles.searchIcon} aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t.articles.searchPlaceholder}
        aria-label={t.articles.searchLabel}
        className={styles.searchInput}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className={styles.searchClear}
          aria-label={t.articles.clearAll}
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
