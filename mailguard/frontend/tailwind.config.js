/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#080d1a',
          dark: '#050811',
          surface: '#0f172a',
          card: '#111827',
          border: '#1e293b',
          accent: '#06b6d4',
          glow: '#00f0ff',
          neon: '#38bdf8',
          blue: '#3b82f6',
          legit: '#10b981',
          spam: '#f59e0b',
          phish: '#ef4444',
          muted: '#94a3b8',
        }
      },
      boxShadow: {
        'glow-cyan': '0 0 20px -3px rgba(6, 182, 212, 0.35)',
        'glow-blue': '0 0 25px -3px rgba(59, 130, 246, 0.35)',
        'glow-red': '0 0 25px -3px rgba(239, 68, 68, 0.35)',
        'glow-green': '0 0 25px -3px rgba(16, 185, 129, 0.35)',
        'glow-amber': '0 0 25px -3px rgba(245, 158, 11, 0.35)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      }
    },
  },
  plugins: [],
}

