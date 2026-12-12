/**
 * KAIROSHI — Design Token Constants
 * Sumber kebenaran tunggal untuk semua nilai desain yang dipakai di komponen.
 * Semua nilai di sini mencerminkan token di globals.css dan tailwind.config.ts.
 */

// ── Colors ────────────────────────────────────────────────────────────────────

export const COLORS = {
  background: {
    DEFAULT: "#111216",
    deep: "#050505",
    surface: "#1A1B20",
    elevated: "#22242A",
  },
  prima: {
    DEFAULT: "#FD8A34",
    hover: "#FC7A1E",
    muted: "rgba(253, 138, 52, 0.12)",
    border: "rgba(253, 138, 52, 0.25)",
    glow: "rgba(253, 138, 52, 0.20)",
  },
  text: {
    primary: "#FFFFFF",
    secondary: "#E0E0E0",
    muted: "#9CA3AF",
    disabled: "#4B5563",
  },
  status: {
    active:   "#F5B942",    // Amber — ACTIVE / ONGOING (badge)
    resolved: "#5C6BC0",    // Slate Indigo — RESOLVED / COMPLETED
    ongoing:  "#F5B942",    // Amber
    archived: "#6B7280",
    critical: "#EF4444",
    featured: "#8676D9",    // Soft Violet-Indigo — FEATURED
  },
  intent: {
    development: "#5C6BC0",
    design:      "#8676D9",
  },
  muted: {
    DEFAULT: "#27272A",     // abu — pill/button sekunder
    hover:   "#323238",
    pill:    "#FD8A34",     // prima pill (prima orange)
  },
  warmSilver: "#E4E0DC",
  border: {
    DEFAULT: "#2A2D35",
    subtle: "#1E2028",
    accent: "rgba(253, 138, 52, 0.25)",
  },
} as const;

// ── Z-Index Layers ────────────────────────────────────────────────────────────

export const Z_INDEX = {
  bottom: -10,
  base: 0,
  sticky: 100,
  overlay: 200,
  modal: 300,
  cursor: 9999,
} as const;

// ── Motion Tokens ─────────────────────────────────────────────────────────────

/** Durasi animasi dalam milidetik */
export const DURATION = {
  bootReveal: 400,
  snappyEntrance: 200,
  microHover: 150,
  exit: 180,
} as const;

/** Easing curves — pakai di Framer Motion sebagai array [x1, y1, x2, y2] */
export const EASING = {
  bootReveal: [0.76, 0, 0.24, 1] as const,
  snappyEntrance: [0.16, 1, 0.3, 1] as const,
  microHover: [0.25, 1, 0.5, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
} as const;

// ── Breakpoints ───────────────────────────────────────────────────────────────

export const BREAKPOINTS = {
  xs: 480,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
  "3xl": 1920,
} as const;

// ── Spacing Scale (px) ────────────────────────────────────────────────────────

export const SPACING = {
  "4": 4,
  "8": 8,
  "12": 12,
  "16": 16,
  "24": 24,
  "32": 32,
  "48": 48,
  "64": 64,
  "96": 96,
} as const;

// ── Site Info ─────────────────────────────────────────────────────────────────

export const SITE = {
  name: "KAIROSHI",
  tagline: "High-Performance Proxy Terminal",
  description:
    "Terminal akses ke portofolio Kairoshi — developer & designer yang membangun sistem presisi dengan estetika taktis.",
  locale: "id_ID",
  timezone: "Asia/Jakarta",
  socials: {
    github: "https://github.com/kairoshiki",
  },
} as const;

// ── Navigation Labels (sesuai DESIGN.md Bab 8) ───────────────────────────────

export const NAV_LABELS = {
  home:            "HOME",
  about:           "PROFILE",
  projects:        "PROJECTS",
  contact:         "GET IN TOUCH",
  projectsDev:     "DEVELOPMENT",
  projectsDesign:  "DESIGN",
  projectsReports: "REPORTS",
} as const;

// ── System State Labels (internal → tampil ke pengunjung) ────────────────────
// Sesuai DESIGN-SYSTEM.md §7.3

export const SYSTEM_STATES = {
  // Nama internal (untuk kode)
  loading: "SYSTEM_LOADING",
  empty:   "ARCHIVE_EMPTY",
  error:   "CONNECTION_ERROR",
  // Copy yang tampil ke pengunjung
  loadingText:  "Loading...",
  emptyText:    "No projects found for this filter.",
  emptyHint:    "Try adjusting the filter or category.",
  errorText:    "Connection error. Please try again.",
  errorAction:  "TRY AGAIN",
} as const;

// ── Status Badge Labels (sesuai DESIGN-SYSTEM.md §2.2) ───────────────────────

export const STATUS_LABELS = {
  active:    "ACTIVE",
  completed: "COMPLETED",
  featured:  "FEATURED",
  resolved:  "RESOLVED",
  ongoing:   "ONGOING",
  alert:     "ALERT",
  archived:  "ARCHIVED",
} as const;

// ── CTA Labels (sesuai DESIGN.md Bab 8) ──────────────────────────────────────

export const CTA_LABELS = {
  viewProfile:      "VIEW PROFILE",
  viewProjects:     "VIEW PROJECTS",
  readMore:         "READ MORE",
  getInTouch:       "GET IN TOUCH",
  startConversation:"START A CONVERSATION",
  contactMe:        "CONTACT ME",
  sendMessage:      "SEND MESSAGE",
  openForWork:      "OPEN FOR WORK",
  limitedAvail:     "LIMITED AVAILABILITY",
} as const;
