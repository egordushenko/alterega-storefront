import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--color-bg) / <alpha-value>)",
        text: "rgb(var(--color-text) / <alpha-value>)",
        teal: "rgb(var(--color-teal) / <alpha-value>)",
        teal2: "rgb(var(--color-teal2) / <alpha-value>)",
        burgundy: "rgb(var(--color-burgundy) / <alpha-value>)"
      },
      borderRadius: {
        xl: "var(--radius-xl)"
      },
      boxShadow: {
        soft: "var(--shadow-soft)"
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"]
      }
    }
  }
};

export default config;
