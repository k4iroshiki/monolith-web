import { DEFAULT_ORACLE_LOCALE, type OracleLocale } from "@/lib/i18n/dictionary";

/**
 * Format tanggal ISO ke format ringkas konsisten sesuai locale Oracle.
 */
export function formatDate(
  iso: string,
  locale: OracleLocale = DEFAULT_ORACLE_LOCALE,
): string {
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}
