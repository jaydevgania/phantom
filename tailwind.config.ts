import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))"
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))"
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))"
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))"
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))"
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))"
        }
      },
      boxShadow: {
        "red-glow": "0 0 0 1px rgba(248, 113, 113, 0.34), 0 0 36px rgba(239, 68, 68, 0.22)",
        "cyan-glow": "0 0 0 1px rgba(34, 211, 238, 0.25), 0 0 34px rgba(34, 211, 238, 0.18)"
      },
      keyframes: {
        "pulse-ring": {
          "0%": { transform: "scale(0.86)", opacity: "0.8" },
          "70%": { transform: "scale(1.28)", opacity: "0" },
          "100%": { transform: "scale(1.28)", opacity: "0" }
        },
        "scan-line": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(420%)" }
        },
        "enter-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        "soft-blink": {
          "0%, 100%": { opacity: "0.35" },
          "50%": { opacity: "1" }
        },
        "meter": {
          "0%": { transform: "translateX(-35%)" },
          "100%": { transform: "translateX(35%)" }
        }
      },
      animation: {
        "pulse-ring": "pulse-ring 1.7s ease-out infinite",
        "scan-line": "scan-line 3.8s linear infinite",
        "enter-up": "enter-up 420ms ease-out both",
        "soft-blink": "soft-blink 1.25s ease-in-out infinite",
        "meter": "meter 1.4s ease-in-out infinite alternate"
      }
    }
  },
  plugins: []
};

export default config;
