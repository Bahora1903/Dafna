/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Light Theme Tokens
        "light-bg": "#FAFAF8",
        "light-surface": "#FFFFFF",
        "primary": "#1F4ED8",
        "primary-hover": "#2563EB",
        "light-text-main": "#111827",
        "light-text-secondary": "#6B7280",
        "light-border": "#E5E7EB",
        "accent": "#C8A97E",
        "success": "#22C55E",

        // Dark Theme Tokens
        "dark-bg": "#0F172A",
        "dark-surface": "#111827",
        "dark-card": "#1E293B",
        "dark-primary": "#3B82F6",
        "dark-text-main": "#F8FAFC",
        "dark-text-secondary": "#CBD5E1",
        "dark-border": "#334155",
        "dark-accent": "#D6B98C",

        // Backward compatibility
        "secondary-container": "#C8A97E",
        "on-secondary-container": "#111827",
        "light-secondary-bg": "#FAFAF8"
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "sm": "8px",
        "md": "12px",
        "lg": "16px",
        "xl": "20px",
        "2xl": "24px",
        "full": "9999px"
      },
      spacing: {
        "stack-xl": "64px",
        "stack-sm": "8px",
        "gutter-mobile": "16px",
        "stack-md": "16px",
        "gutter-desktop": "24px",
        "stack-lg": "32px",
        "container-max": "1320px",
        "margin-desktop": "24px",
        "stack-xs": "4px",
        "base": "8px",
        "margin-mobile": "16px"
      },
      fontFamily: {
        "manrope": ["Manrope", "sans-serif"],
        "inter": ["Inter", "sans-serif"]
      }
    },
  },
  plugins: [],
}
