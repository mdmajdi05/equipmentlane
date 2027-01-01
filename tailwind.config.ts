import type { Config } from "tailwindcss";
import colors from "tailwindcss/colors";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#142D4E", 700: "#1b3a63", 800: "#142D4E", 900: "#0e2038" },
        steel: { DEFAULT: "#245B91", 600: "#1d4a76", 400: "#4a7fb3", 100: "#dce8f4" },
        // Keep default amber steps (used by the internal SEO report) with a WCAG-AA 600 for white text.
        amber: { ...colors.amber, DEFAULT: "#F08A24", 600: "#b45309", 100: "#fdebd6" },
        mist: "#F3F6FA",
        slate: { ...colors.slate, ink: "#263445", muted: "#526176", line: "#d7dfe9" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Manrope", "Segoe UI", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Sora", "Manrope", "Segoe UI", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      maxWidth: { page: "1240px" },
    },
  },
  plugins: [],
};

export default config;
