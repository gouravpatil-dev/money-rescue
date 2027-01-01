const LIGHT = {
  COLORS: {
    ink: '#1D2A2A', muted: '#58665F', grid: '#E7E2D8', surface: '#FFFFFF', tooltip: '#1D2A2A',
    evergreen: '#1F5A48', brass: '#A9792B', slate: '#5B6B78',
    good: '#2E7454', warn: '#A86B12', bad: '#A8462F',
  },
  PALETTE: ['#4C6A88', '#C48A2C', '#B0583F', '#8FAE8B', '#76587A', '#3E8A86', '#D3B98A', '#6F7A3A', '#9C7560', '#A3A9A5', '#5E4B3C'],
};

const DARK = {
  COLORS: {
    ink: '#E8E5DC', muted: '#A2ACA6', grid: '#26302C', surface: '#1A221F', tooltip: '#2C3833',
    evergreen: '#5DAE8B', brass: '#D2A85C', slate: '#8796A3',
    good: '#6CBF91', warn: '#DDA94A', bad: '#E38A6E',
  },
  PALETTE: ['#7F9DBB', '#D9A54C', '#D47E64', '#A3C29F', '#A586A9', '#62B0AB', '#D8C49B', '#A0AC63', '#BF9A84', '#B4BAB6', '#A08670'],
};

export function paletteFor(theme) {
  return theme === 'dark' ? DARK : LIGHT;
}

export const CSS = {
  good: 'rgb(var(--good))',
  warn: 'rgb(var(--warn))',
  bad: 'rgb(var(--bad))',
};
