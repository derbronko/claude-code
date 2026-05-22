/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#06080f",
          900: "#0a0e1a",
          800: "#111827",
          700: "#1f2937",
          600: "#374151",
        },
        ember: {
          300: "#fde68a",
          400: "#fcd34d",
          500: "#fbbf24",
          600: "#d97706",
        },
        beam: {
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
        },
        glade: {
          400: "#34d399",
          500: "#10b981",
        },
        rust: {
          400: "#f87171",
          500: "#ef4444",
        },
        teal: {
          400: "#2dd4bf",
        },
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "sans-serif"],
        display: ['"Cinzel"', "Georgia", "serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { filter: "drop-shadow(0 0 4px currentColor)" },
          "50%": { filter: "drop-shadow(0 0 12px currentColor)" },
        },
        floatIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        pulseGlow: "pulseGlow 2.4s ease-in-out infinite",
        floatIn: "floatIn 220ms ease-out both",
      },
    },
  },
  plugins: [],
};
