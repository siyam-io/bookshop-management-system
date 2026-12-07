import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "Cambria", "serif"],
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        paper: {
          DEFAULT: "#FAF8F5",
          subtle: "#F3EFE8",
          muted: "#EAE4DA",
        },
        ink: {
          DEFAULT: "#181614",
          secondary: "#4A453F",
          muted: "#78716A",
        },
        charcoal: {
          DEFAULT: "#141517",
          surface: "#1B1D20",
          elevated: "#23262A",
          border: "#2E3238",
        },
        accent: {
          DEFAULT: "#8C3B2B",
          hover: "#732F22",
          soft: "#F4E8E5",
          dark: "#C86B56",
        },
      },
    },
  },
  plugins: [],
};

export default config;
