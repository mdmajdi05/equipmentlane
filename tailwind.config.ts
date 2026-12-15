import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#142D4E", 700: "#1b3a63", 800: "#142D4E", 900: "#0e2038" },
        steel: { DEFAULT: "#245B91", 600: "#1d4a76", 400: "#4a7fb3", 100: "#dce8f4" },
        amber: { DEFAULT: "#F08A24", 600: "#d6740f", 100: "#fdebd6" },
        mist: "#F3F6FA",
        slate: { ink: "#263445", muted: "#5b6b7e", line: "#d7dfe9" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "IBM Plex Sans", "Segoe UI", "system-ui", "sans-serif"],
        display: ["var(--font-sans)", "IBM Plex Sans", "Segoe UI", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      maxWidth: { page: "1240px" },
    },
  },
  plugins: [],
};

export default config;
