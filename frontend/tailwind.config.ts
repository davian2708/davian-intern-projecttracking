import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "hsl(var(--bg))",
        surface: "hsl(var(--surface))",
        border: "hsl(var(--border))",
        ink: "hsl(var(--ink))",
        muted: "hsl(var(--muted))",
        accent: {
          DEFAULT: "hsl(var(--accent))",
          soft: "hsl(var(--accent-soft))",
        },
        // Status/priority palette — each color carries fixed meaning app-wide
        critical: "hsl(var(--critical))",
        high: "hsl(var(--high))",
        medium: "hsl(var(--medium))",
        low: "hsl(var(--low))",
        completed: "hsl(var(--completed))",
        active: "hsl(var(--active))",
        review: "hsl(var(--review))",
        pending: "hsl(var(--pending))",
        available: "hsl(var(--available))",
        busy: "hsl(var(--busy))",
        away: "hsl(var(--away))",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        sm: "6px",
        md: "10px",
        lg: "14px",
      },
      boxShadow: {
        card: "0 1px 2px hsl(220 20% 10% / 0.04), 0 1px 1px hsl(220 20% 10% / 0.03)",
        raised: "0 4px 16px hsl(220 20% 10% / 0.10)",
      },
      keyframes: {
        pulseRing: {
          "0%": { boxShadow: "0 0 0 0 hsl(var(--available) / 0.45)" },
          "100%": { boxShadow: "0 0 0 8px hsl(var(--available) / 0)" },
        },
      },
      animation: {
        pulseRing: "pulseRing 1.8s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
