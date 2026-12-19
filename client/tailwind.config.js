/** @type {import('tailwindcss').Config} */
// Colours are CSS variables (see src/index.css) so every class switches with light/dark mode.
// The reasoning behind the palette is in src/lib/palette.js.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Public Sans Variable"', 'system-ui', 'sans-serif'],
        display: ['"Source Serif 4 Variable"', 'Georgia', 'serif'],
      },
      colors: {
        bg: v('bg'),
        bgElevated: v('bg-elevated'),
        surfaceSunk: v('surface-sunk'),
        card: v('card'),
        cardHover: v('card-hover'),
        border: v('border'),
        borderStrong: v('border-strong'),
        text: v('text'),
        muted: v('muted'),
        muted2: v('muted2'),
        accent: v('accent'),
        accentHover: v('accent-hover'),
        onAccent: v('on-accent'),
        accent2: v('accent2'),
        good: v('good'),
        warn: v('warn'),
        bad: v('bad'),
        overlay: v('overlay'),
      },
      boxShadow: {
        soft: 'var(--shadow-soft)',
        pop: 'var(--shadow-pop)',
      },
      borderRadius: {
        xl2: '12px',
      },
    },
  },
  plugins: [],
};
