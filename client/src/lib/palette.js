// Money Rescue colour system.
//
// Why these colours: money is stressful, and alarm colours make people avoid looking at
// their finances (the "ostrich effect"). So the base is calm (warm paper in light mode,
// a deep green-charcoal in dark mode, never pure black or neon), the main colour is
// evergreen (growth and safety), and problems use terracotta and ochre instead of siren
// red. Spending is shown in a neutral slate, because spending is not a failure; only
// overspending gets a warning colour.
//
// UI colours live as CSS variables in index.css (so Tailwind classes switch with the
// theme). Charts draw on a canvas and can't read CSS variables, so they use these.

const LIGHT = {
  COLORS: {
    ink: '#1D2A2A', muted: '#58665F', grid: '#E7E2D8', surface: '#FFFFFF', tooltip: '#1D2A2A',
    evergreen: '#1F5A48', brass: '#A9792B', slate: '#5B6B78',
    good: '#2E7454', warn: '#A86B12', bad: '#A8462F',
  },
  // Earthy, distinct, none of them shouting. Evergreen is kept for income and progress.
  PALETTE: ['#4C6A88', '#C48A2C', '#B0583F', '#8FAE8B', '#76587A', '#3E8A86', '#D3B98A', '#6F7A3A', '#9C7560', '#A3A9A5', '#5E4B3C'],
};

const DARK = {
  COLORS: {
    ink: '#E8E5DC', muted: '#A2ACA6', grid: '#26302C', surface: '#1A221F', tooltip: '#2C3833',
    evergreen: '#5DAE8B', brass: '#D2A85C', slate: '#8796A3',
    good: '#6CBF91', warn: '#DDA94A', bad: '#E38A6E',
  },
  // The same hues, lifted so they read on a dark background without glowing.
  PALETTE: ['#7F9DBB', '#D9A54C', '#D47E64', '#A3C29F', '#A586A9', '#62B0AB', '#D8C49B', '#A0AC63', '#BF9A84', '#B4BAB6', '#A08670'],
};

export function paletteFor(theme) {
  return theme === 'dark' ? DARK : LIGHT;
}

// For inline styles in the DOM: these follow the theme automatically.
export const CSS = {
  good: 'rgb(var(--good))',
  warn: 'rgb(var(--warn))',
  bad: 'rgb(var(--bad))',
};
