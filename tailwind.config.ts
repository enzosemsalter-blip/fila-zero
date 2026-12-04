import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#EEEEEE",
        ink: {
          DEFAULT: "#071B2B",
          muted: "rgba(7, 27, 43, 0.68)",
          subtle: "rgba(7, 27, 43, 0.76)",
        },
        teal: {
          brand: "#167D8D",
          deep: "#116674",
        },
        ice: {
          DEFAULT: "#B9E4E8",
          soft: "rgba(185, 228, 232, 0.22)",
          card: "rgba(185, 228, 232, 0.34)",
          panel: "rgba(185, 228, 232, 0.44)",
          pill: "rgba(185, 228, 232, 0.52)",
          active: "rgba(185, 228, 232, 0.65)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "24px",
        panel: "26px",
        promo: "18px",
        btn: "16px",
        input: "11px",
      },
    },
  },
  plugins: [],
};

export default config;
