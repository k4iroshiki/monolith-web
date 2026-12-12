import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // Dua locale yang didukung sesuai DESIGN-SYSTEM.md §9
  locales: ["en", "id"],

  // Default: English. Fallback jika browser locale tidak cocok
  defaultLocale: "en",

  // Prefix: selalu tampilkan locale di URL (en/projects, id/projects)
  // kecuali default locale tidak butuh prefix (opsi: "always" | "as-needed")
  localePrefix: "as-needed",
});

export type Locale = (typeof routing.locales)[number];
