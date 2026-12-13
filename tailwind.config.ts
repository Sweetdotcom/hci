import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F5F5F2",
        surface: "#FFFFFF",
        ink: "#242722",
        // Slightly deepened from #777B75 so body-size text meets WCAG AA contrast.
        muted: "#686C66",
        accent: { DEFAULT: "#526B5B", dark: "#43584B", light: "#E8EEE8" },
        line: "#E6E7E2",
        success: { DEFAULT: "#547D61", light: "#EAF1EC" },
        warning: { DEFAULT: "#B58B4B", light: "#F6EFE2" },
        danger: { DEFAULT: "#B65F59", light: "#F7EAE9" },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(36,39,34,0.04), 0 1px 1px rgba(36,39,34,0.03)",
        lift: "0 6px 20px -8px rgba(36,39,34,0.14)",
      },
      borderRadius: { card: "12px" },
    },
  },
  plugins: [],
};
export default config;
