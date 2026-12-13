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
          950: "#F8FAFC",
          900: "#FFFFFF",
          850: "#EEF4FF",
          800: "#F1F5F9",
          700: "#E2E8F0",
          600: "#CBD5E1",
        },
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#60a5fa",
          400: "#3b82f6",
          500: "#2563eb",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
          950: "#172554",
        },
        emeraldBrand: {
          DEFAULT: "#10B981",
          light: "#D1FAE5",
        },
        orangeAccent: {
          DEFAULT: "#F97316",
          light: "#FFEDD5",
        },
      },
      boxShadow: {
        soft: "0 4px 20px -2px rgba(15, 23, 42, 0.06), 0 2px 6px -1px rgba(15, 23, 42, 0.04)",
        card: "0 16px 36px -8px rgba(37, 99, 235, 0.12), 0 0 0 1px rgba(15, 23, 42, 0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
