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
        background: "var(--background)",
        foreground: "var(--foreground)",
        deep: "#0a0f1c",
        card: "rgba(16, 24, 40, 0.7)",
        "neon-cyan": "#00f5ff",
        "neon-pink": "#ff00aa",
        "neon-green": "#00ff88",
        "neon-red": "#ff4444",
        "neon-yellow": "#ffdd00",
        secondary: "#8892a6",
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(0, 245, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 245, 255, 0.03) 1px, transparent 1px)",
      },
      fontFamily: {
        sans: ["var(--font-outfit)", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
