import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  // Tailwind v4 masih pakai content scan untuk class detection
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./features/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./utils/**/*.{ts,tsx}",
    "../Packages/ui/src/**/*.{ts,tsx}", 
  ],

  // Dark mode via class (dikelola next-themes)
  darkMode: "class",

  theme: {
    extend: {
      // ── Design Tokens dari DESIGN.md ──────────────────────────────────
      colors: {
        // Backgrounds
        background: {
          DEFAULT: "#111216", // Deep Charcoal — ruang server utama
          deep: "#050505",    // Pitch Black — layer paling dalam
          surface: "#1A1B20", // Surface cards & panels
          elevated: "#22242A", // Elevated surface (modal, drawer)
        },

        // Aksen tunggal — hanya untuk elemen interaktif
        accent: {
          DEFAULT: "#14B8A6", // Jade Turquoise — sinyal aktif primer
          bright: "#00F5FF",  // Electric Cyan — highlight/glow state
          muted: "#0D8A7D",   // Aksen redup untuk border/divider
          glow: "#14B8A620",  // Glow layer (transparan)
        },

        // Teks
        text: {
          primary: "#FFFFFF",   // Teks utama
          secondary: "#E0E0E0", // Silver Grey — body text, NTE influence
          muted: "#9CA3AF",     // Teks tersier, placeholder
          disabled: "#4B5563",  // Disabled state
        },

        // Status badges (Field Archive / Reports)
        status: {
          active: "#22C55E",    // ACTIVE / OPEN_FOR_COMMISSIONS
          resolved: "#14B8A6",  // RESOLVED / COMPLETED
          ongoing: "#F59E0B",   // ONGOING / IN_PROGRESS
          archived: "#6B7280",  // ARCHIVED / CLOSED
          critical: "#EF4444",  // ERROR / CRITICAL
        },

        // Borders
        border: {
          DEFAULT: "#2A2D35",
          subtle: "#1E2028",
          accent: "#14B8A640",
        },
      },

      // ── Tipografi ────────────────────────────────────────────────────
      fontFamily: {
        // Judul — bold/condensed, otoritas
        heading: ["var(--font-heading)", "Impact", "Arial Narrow", "sans-serif"],
        // Body — clean, readability
        body: ["var(--font-body)", "Inter", "system-ui", "sans-serif"],
        // Data/metadata — mesin terketik
        mono: ["var(--font-mono)", "JetBrains Mono", "Fira Code", "monospace"],
      },

      fontSize: {
        // Display sizes untuk hero headlines
        "display-2xl": ["4.5rem", { lineHeight: "1", letterSpacing: "-0.02em" }],
        "display-xl": ["3.75rem", { lineHeight: "1", letterSpacing: "-0.02em" }],
        "display-lg": ["3rem", { lineHeight: "1.1", letterSpacing: "-0.01em" }],
        "display-md": ["2.25rem", { lineHeight: "1.2", letterSpacing: "-0.01em" }],
        "display-sm": ["1.875rem", { lineHeight: "1.2" }],
      },

      // ── Spacing ──────────────────────────────────────────────────────
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
        "container": "1280px",
      },

      // ── Animasi & Keyframes ──────────────────────────────────────────
      keyframes: {
        // CRT power-on effect
        "crt-on": {
          "0%": { opacity: "0", transform: "scaleY(0.02) scaleX(1.1)", filter: "brightness(3)" },
          "10%": { opacity: "1", transform: "scaleY(1.05) scaleX(1.02)", filter: "brightness(2)" },
          "20%": { transform: "scaleY(0.98) scaleX(1)", filter: "brightness(1.5)" },
          "100%": { transform: "scaleY(1) scaleX(1)", filter: "brightness(1)" },
        },
        // Scan line sweep
        "scan-line": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
        // Chromatic aberration flicker
        "glitch": {
          "0%, 100%": { transform: "translate(0)", filter: "none" },
          "20%": { transform: "translate(-2px, 1px)", filter: "hue-rotate(90deg)" },
          "40%": { transform: "translate(2px, -1px)", filter: "hue-rotate(-90deg)" },
          "60%": { transform: "translate(-1px, 2px)", filter: "hue-rotate(45deg)" },
          "80%": { transform: "translate(1px, -2px)", filter: "hue-rotate(-45deg)" },
        },
        // Pulse glow untuk aksen
        "glow-pulse": {
          "0%, 100%": { boxShadow: "0 0 4px 1px #14B8A640" },
          "50%": { boxShadow: "0 0 12px 3px #14B8A680" },
        },
        // Fade up — entrance standar
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        // Reveal dari kiri
        "reveal-left": {
          "0%": { clipPath: "inset(0 100% 0 0)" },
          "100%": { clipPath: "inset(0 0% 0 0)" },
        },
      },

      animation: {
        "crt-on": "crt-on 0.6s ease-out forwards",
        "scan-line": "scan-line 3s linear infinite",
        "glitch": "glitch 0.4s steps(1) infinite",
        "glow-pulse": "glow-pulse 2s ease-in-out infinite",
        "fade-up": "fade-up 0.5s ease-out forwards",
        "reveal-left": "reveal-left 0.6s cubic-bezier(0.77, 0, 0.18, 1) forwards",
      },

      // ── Border radius ────────────────────────────────────────────────
      borderRadius: {
        "xs": "0.125rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
      },

      // ── Box shadow (glow effects) ─────────────────────────────────────
      boxShadow: {
        "glow-accent": "0 0 20px 4px #14B8A630",
        "glow-accent-lg": "0 0 40px 8px #14B8A640",
        "glow-cyan": "0 0 20px 4px #00F5FF30",
        "inner-subtle": "inset 0 1px 0 0 rgba(255,255,255,0.05)",
        "panel": "0 4px 24px 0 rgba(0,0,0,0.6)",
      },

      // ── Backdrop blur ────────────────────────────────────────────────
      backdropBlur: {
        "xs": "4px",
        "navbar": "24px",  // Glassmorphism navbar
        "modal": "40px",   // Modal overlay
      },

      // ── Background image ─────────────────────────────────────────────
      backgroundImage: {
        "noise": "url('/assets/images/noise.png')",
        "grid-subtle": "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px)",
        "caution-stripe": "repeating-linear-gradient(45deg, #14B8A610 0, #14B8A610 1px, transparent 0, transparent 50%)",
        "gradient-radial-accent": "radial-gradient(circle at center, #14B8A615 0%, transparent 70%)",
      },

      // ── Screen breakpoints ───────────────────────────────────────────
      screens: {
        "xs": "480px",
        "3xl": "1920px",
      },
    },
  },

  plugins: [
    typography,
  ],
};

export default config;
