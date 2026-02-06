import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./context/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        safe: "#16a34a",
        watch: "#ca8a04",
        alert: "#dc2626",
        council: {
          navy: "#0f172a",
          slate: "#1e293b",
          blue: "#1d4ed8",
        },
      },
    },
  },
  plugins: [],
};
export default config;
