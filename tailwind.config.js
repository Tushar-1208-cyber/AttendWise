/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Mark Pro"', '"Figtree"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        digii: {
          red: 'var(--color-digii-red)',
          redTint: 'var(--color-digii-red-tint)',
          yellow: 'var(--color-digii-yellow)',
          orange: 'var(--color-digii-orange)',
          pink: 'var(--color-digii-pink)',
          green: 'var(--color-digii-green)',
          blue: 'var(--color-digii-blue)',
          purple: 'var(--color-digii-purple)',
          royal: 'var(--color-digii-royal)',
        },
        surface: {
          DEFAULT: 'var(--surface-primary)',
          secondary: 'var(--surface-secondary)',
          elevated: 'var(--surface-elevated)',
        },
        ink: {
          DEFAULT: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
      },
    },
  },
  plugins: [],
};
