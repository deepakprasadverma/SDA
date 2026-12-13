import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        heading: ["var(--font-poppins)", "system-ui", "sans-serif"],
      },
      colors: {
        matte: {
          950: "#F8F7FC",
          900: "#FFFFFF",
          850: "#F5F3FF",
          800: "#F1F5F9",
          700: "#E2E8F0",
          600: "#CBD5E1",
        },
        brand: {
          50: "#f5f3ff",
          100: "#ede9fe",
          200: "#ddd6fe",
          300: "#8b5cf6",
          400: "#7c3aed",
          500: "#6d28d9",
          600: "#6d28d9",
          700: "#5b21b6",
          800: "#4c1d95",
          900: "#3b0764",
          950: "#2e1065",
        },
      },
      boxShadow: {
        soft: "0 6px 24px -4px rgba(109, 40, 217, 0.08), 0 2px 10px -2px rgba(15, 23, 42, 0.04)",
        card: "0 16px 38px -8px rgba(109, 40, 217, 0.12), 0 0 0 1px rgba(109, 40, 217, 0.07)",
      },
    },
  },
  plugins: [],
};

export default config;
