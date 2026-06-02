import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0a0a0c",
          900: "#111114",
          800: "#1a1a1f",
          700: "#26262d",
          600: "#3a3a44",
          500: "#5a5a66",
          400: "#8a8a96",
        },
        gold: {
          50: "#fbf6e8",
          100: "#f4e9c4",
          200: "#ebd692",
          300: "#dcc066",
          400: "#cba94a",
          500: "#b8932f",
          600: "#967624",
          700: "#6f581a",
        },
        signal: {
          good: "#34d399",
          warn: "#fbbf24",
          bad: "#f87171",
        },
      },
      fontFamily: {
        display: ["ui-serif", "Georgia", "Cambria", "serif"],
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      backgroundImage: {
        "radial-gold":
          "radial-gradient(circle at 20% 0%, rgba(184,147,47,0.18), transparent 55%), radial-gradient(circle at 80% 30%, rgba(184,147,47,0.10), transparent 55%)",
      },
    },
  },
  plugins: [],
};

export default config;
