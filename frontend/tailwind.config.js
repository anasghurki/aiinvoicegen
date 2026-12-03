/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./context/**/*.{js,jsx}",
    "./assets/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      screens: {
        xs: "480px",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
        display: [
          "var(--font-jakarta)",
          "var(--font-inter)",
          "system-ui",
          "sans-serif",
        ],
      },
      // Aligned to InvoiceGen Logo Palette:
      // Deep Navy (#04102B / #0A192F) + Electric Royal Blue (#0066FF) + Bright Sky Blue (#00A3FF)
      colors: {
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          400: "#38bdf8",
          500: "#0095ff",
          600: "#0066ff",
          700: "#0052cc",
          900: "#0a192f",
          950: "#04102b",
          DEFAULT: "#0066ff",
          dark: "#0052cc",
        },
        indigo: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#7dd3fc",
          400: "#00a3ff",
          500: "#0080ff",
          600: "#0066ff",
          700: "#004ecc",
          800: "#003999",
          900: "#0a192f",
          950: "#04102b",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(4, 16, 43, 0.05), 0 4px 12px rgba(0, 102, 255, 0.06)",
        card: "0 1px 3px rgba(4, 16, 43, 0.06), 0 1px 2px rgba(4, 16, 43, 0.04)",
      },
    },
  },
  plugins: [],
};
