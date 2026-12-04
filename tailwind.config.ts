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
        canvas: "#F5F7F8",
        surface: "#FFFFFF",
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
          mist: "#E5F4F6",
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
      boxShadow: {
        card: "0 1px 2px rgba(7, 27, 43, 0.04), 0 8px 24px -12px rgba(7, 27, 43, 0.07)",
        "card-hover":
          "0 4px 12px rgba(7, 27, 43, 0.06), 0 20px 40px -14px rgba(22, 125, 141, 0.16)",
        pill:
          "0 8px 30px -6px rgba(7, 27, 43, 0.08), 0 1px 3px rgba(7, 27, 43, 0.05)",
        dialog:
          "0 12px 36px -8px rgba(7, 27, 43, 0.18), 0 2px 8px rgba(7, 27, 43, 0.08)",
      },
      keyframes: {
        ripple: {
          "0%": { transform: "scale(0)", opacity: "0.38" },
          "100%": { transform: "scale(2.8)", opacity: "0" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "70%": { transform: "scale(2.1)", opacity: "0" },
          "100%": { transform: "scale(2.1)", opacity: "0" },
        },
      },
      animation: {
        ripple: "ripple 550ms cubic-bezier(0.22, 1, 0.36, 1) forwards",
        shimmer: "shimmer 1.6s linear infinite",
        "pulse-ring": "pulse-ring 1.8s cubic-bezier(0.22, 1, 0.36, 1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
