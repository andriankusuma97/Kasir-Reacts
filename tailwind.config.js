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
        brand: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        pos: {
          dark: '#0b0f19',
          card: '#111827',
          border: '#1f293d',
          accent: '#10b981',
          danger: '#ef4444',
          gold: '#f59e0b',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
      },
      animation: {
        'scan-flash': 'scanFlash 0.35s ease-out',
        'ping-once': 'ping 0.5s cubic-bezier(0, 0, 0.2, 1) 1',
      },
      keyframes: {
        scanFlash: {
          '0%': { boxShadow: 'inset 0 0 40px rgba(34, 197, 94, 0.6)', borderColor: '#22c55e' },
          '100%': { boxShadow: 'none' },
        }
      }
    },
  },
  plugins: [],
}
