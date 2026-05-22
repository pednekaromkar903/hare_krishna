import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        'emergency-red': 'var(--emergency-red)',
        'warning-amber': 'var(--warning-amber)',
        'safe-green': 'var(--safe-green)',
        'active-cyan': 'var(--active-cyan)',
        'night-navy': 'var(--night-navy)',
        'surface-dark': 'var(--surface-dark)',
        'surface-card': 'var(--surface-card)',
      },
      fontFamily: {
        rajdhani: ['var(--font-rajdhani)', 'sans-serif'],
        inter: ['var(--font-inter)', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
