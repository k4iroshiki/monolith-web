// Nilai cermin token warna dari Packages/ui/src/styles/theme.css untuk konteks
// non-CSS (metadata viewport, fallback warna canvas). CSS tetap memakai var().
export const UI_COLOR_FALLBACKS = {
  accentSoft: "#73B8FC",
  textMuted: "#888888",
  bgCanvas: "#111111",
} as const;
