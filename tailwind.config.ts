import type { Config } from "tailwindcss";

/**
 * The app is drawn as a printed World Cup wall chart: white boxes on a green
 * sheet, black type, and everything the user decides written in blue pen.
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        pitch: { DEFAULT: "#0b6844", deep: "#074a30" },
        paper: { DEFAULT: "#fdfdfb", shade: "#eef1ec" },
        ink: { DEFAULT: "#151a17", soft: "#58625c" },
        rule: "#c2cbc5",
        pen: "#1c3a9f",
        marker: { DEFAULT: "#ffd630", light: "#ffeb8f" },
        danger: "#bb2a1e",
      },
      fontFamily: {
        sans: ["var(--font-print)", "Arial", "sans-serif"],
        pen: ["var(--font-pen)", "cursive"],
      },
      keyframes: {
        write: {
          from: { clipPath: "inset(-40% 100% -40% 0)" },
          to: { clipPath: "inset(-40% -5% -40% 0)" },
        },
      },
      animation: {
        write: "write 0.28s ease-out both",
        "write-slow": "write 0.9s 0.15s ease-in-out both",
      },
    },
  },
  plugins: [],
};

export default config;
