/** @type {import('tailwindcss').Config} */
// Colour choices are deliberate, see src/lib/palette.js for the reasoning.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Public Sans Variable"', 'system-ui', 'sans-serif'],
        display: ['"Source Serif 4 Variable"', 'Georgia', 'serif'],
      },
      colors: {
        bg: '#F5F3EE',          // warm paper: calmer than stark white or a neon-dark screen
        bgElevated: '#ECE8DF',  // sidebar, inputs, bar tracks
        card: '#FFFFFF',
        cardHover: '#F9F7F3',
        border: '#E0DACE',
        text: '#1D2A2A',        // deep green-black ink
        muted: '#58665F',
        muted2: '#87908A',
        accent: '#1F5A48',      // evergreen: growth, safety, steadiness
        accent2: '#A9792B',     // brass: value and reward, used sparingly
        good: '#2E7454',
        warn: '#A86B12',
        bad: '#A8462F',         // terracotta: a firm "look here" without panic red
      },
      borderRadius: {
        xl2: '12px',
      },
    },
  },
  plugins: [],
};
