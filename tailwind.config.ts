import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--color-canvas)",
        card: "var(--color-card)",
        "surface-muted": "var(--color-surface-muted)",
        ink: "var(--color-ink)",
        "ink-muted": "var(--color-ink-muted)",
        primary: {
          DEFAULT: "var(--color-primary)",
          foreground: "var(--color-primary-foreground)",
          soft: "var(--color-primary-soft)",
        },
        accent: {
          DEFAULT: "var(--color-accent)",
          foreground: "var(--color-accent-foreground)",
          soft: "var(--color-accent-soft)",
        },
        border: "var(--color-border)",
        "border-strong": "var(--color-border-strong)",
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-jakarta)", "var(--font-inter)", "system-ui", "sans-serif"],
        arabic: ["var(--font-amiri)", "var(--font-scheherazade)", "serif"],
      },
      maxWidth: {
        container: "82rem",
        prose: "68ch",
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 23, 42, 0.05), 0 0 0 1px var(--color-border)",
        float: "0 12px 32px rgba(15, 23, 42, 0.12)",
      },
      keyframes: {
        ticker: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "mascot-float": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "mascot-shadow": {
          "0%, 100%": { transform: "scaleX(1)", opacity: "0.28" },
          "50%": { transform: "scaleX(0.76)", opacity: "0.12" },
        },
        "drawer-slide-down": {
          "0%": { transform: "translateY(-14px)", opacity: "0" },
          "100%": { transform: "translateY(0px)", opacity: "1" },
        },
        "docx-border-pulse": {
          "0%, 100%": {
            borderColor: "var(--color-accent)",
            boxShadow: "0 0 0 0 var(--color-accent-soft)",
          },
          "50%": {
            borderColor: "var(--color-primary)",
            boxShadow: "0 0 0 6px var(--color-primary-soft)",
          },
        },
        "reaction-bounce": {
          "0%": { transform: "scale(1)" },
          "30%": { transform: "scale(1.26) rotate(-6deg)" },
          "60%": { transform: "scale(0.92) rotate(4deg)" },
          "100%": { transform: "scale(1) rotate(0deg)" },
        },
      },
      animation: {
        ticker: "ticker 35s linear infinite",
        "mascot-float": "mascot-float 2.6s ease-in-out infinite",
        "mascot-shadow": "mascot-shadow 2.6s ease-in-out infinite",
        "drawer-slide-down": "drawer-slide-down 0.24s cubic-bezier(0.16, 1, 0.3, 1)",
        "docx-border-pulse": "docx-border-pulse 1.3s ease-in-out infinite",
        "reaction-bounce": "reaction-bounce 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
