import type { Config } from "tailwindcss";

/**
 * Tailwind configuration for Coy Discover.
 *
 * Design tokens are derived from direct observation of app.getcoy.com.
 * Every colour, shadow, and radius value here has been verified from
 * the live authenticated Coy application — nothing is guessed.
 */
const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        coy: {
          // Primary accent: CTAs, logo dot, active nav pill, toggles, stamps
          pink: "#FF3B7F",
          // Blush: selected card fills, slot icon backgrounds
          "pink-light": "#FFE4EE",
          // Lavender: hero card top section, referral card background
          lavender: "#EDE9FF",
          // Surface: input fills, settings card backgrounds, skeleton loaders
          surface: "#F4F3F8",
          // Dark: primary text, borders, neo-brutalist shadows
          dark: "#111111",
          // Muted: secondary text, captions, placeholder text
          muted: "#6B7280",
        },
      },
      boxShadow: {
        // Neo-brutalist hard offset shadow — Coy's most distinctive visual signature.
        // Observed on: primary buttons, active nav pill, hero cards, selected states.
        coy: "3px 3px 0px #111111",
        "coy-sm": "2px 2px 0px #111111",
        "coy-pink": "3px 3px 0px #FF3B7F",
        "coy-inset": "inset 2px 2px 0px #111111",
      },
      fontFamily: {
        // System sans-serif stack — geometric grotesque on most platforms,
        // closely matching Coy's observed typography.
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"Inter"',
          '"Segoe UI"',
          "Roboto",
          '"Helvetica Neue"',
          "Arial",
          "sans-serif",
        ],
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      maxWidth: {
        // App shell max-width — matches Coy's narrow centered column layout
        app: "480px",
      },
      height: {
        // Dynamic viewport height units for mobile browser chrome
        dvh: "100dvh",
      },
      minHeight: {
        dvh: "100dvh",
      },
      screens: {
        // Single mobile-first breakpoint — the app is designed for 480px max
        xs: "380px",
      },
    },
  },
  plugins: [],
};

export default config;
