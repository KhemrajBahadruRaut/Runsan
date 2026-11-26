import type { Config } from "tailwindcss";

export default {
content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#16213A", soft: "#4A5570", faint: "#8A93A8" },
        mist: "#EEF1F5",
        line: "#DCE1E9",
        marigold: { DEFAULT: "#F0A02B", dark: "#B9730A", wash: "#FDF1DC" },
        river: { DEFAULT: "#1F7A8C", wash: "#E3F1F4" },
        rhodo: "#D6335B",
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', "system-ui", "sans-serif"],
        body: ['"DM Sans"', "system-ui", "sans-serif"],
      },
      borderRadius: { panel: "20px" },
    },
  },
  plugins: [],
} satisfies Config;
