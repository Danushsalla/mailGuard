/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        nb: {
          bg: '#FAF8F3',
          surface: '#FFFFFF',
          subtle: '#F2EFE6',
          ink: '#111111',
          yellow: '#FFDE00',
          cyan: '#67E8F9',
          mint: '#86EFAC',
          amber: '#FCD34D',
          red: '#FCA5A5',
          danger: '#EF4444',
          success: '#22C55E',
          warn: '#F59E0B',
        }
      },
      boxShadow: {
        'brutal-sm': '2px 2px 0px #111111',
        'brutal': '4px 4px 0px #111111',
        'brutal-lg': '6px 6px 0px #111111',
      },
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      }
    },
  },
  plugins: [],
}
