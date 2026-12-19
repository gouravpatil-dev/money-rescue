import React from 'react';
import { Chart as ChartJS, ArcElement, BarElement, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend, Filler } from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';

ChartJS.register(ArcElement, BarElement, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend, Filler);

import { PALETTE, COLORS } from '../lib/palette.js';

ChartJS.defaults.font.family = '"Public Sans Variable", system-ui, sans-serif';
ChartJS.defaults.color = COLORS.muted;
ChartJS.defaults.plugins.tooltip.backgroundColor = COLORS.ink;
ChartJS.defaults.plugins.tooltip.padding = 10;
ChartJS.defaults.plugins.tooltip.cornerRadius = 6;
const AXIS_OPTS = { ticks: { color: COLORS.muted }, grid: { color: COLORS.grid } };
const AXIS_NOGRID = { ticks: { color: COLORS.muted }, grid: { display: false } };

export function DonutChart({ labels, data, height = 220 }) {
  return (
    <div style={{ height }}>
      <Doughnut
        data={{ labels, datasets: [{ data, backgroundColor: PALETTE, borderWidth: 2, borderColor: '#FFFFFF' }] }}
        options={{ maintainAspectRatio: false, cutout: '65%', plugins: { legend: { position: 'bottom', labels: { color: COLORS.muted, boxWidth: 10, font: { size: 11 } } } } }}
      />
    </div>
  );
}

export function GroupedBarChart({ labels, datasets, height = 220, horizontal = false }) {
  return (
    <div style={{ height }}>
      <Bar
        data={{ labels, datasets: datasets.map((d, i) => ({ ...d, backgroundColor: d.backgroundColor || PALETTE[i % PALETTE.length], borderRadius: 3, maxBarThickness: 36 })) }}
        options={{
          indexAxis: horizontal ? 'y' : 'x',
          maintainAspectRatio: false,
          plugins: { legend: { display: datasets.length > 1, labels: { color: COLORS.muted } } },
          scales: horizontal ? { x: AXIS_OPTS, y: AXIS_NOGRID } : { x: AXIS_NOGRID, y: AXIS_OPTS },
        }}
      />
    </div>
  );
}

export function TrendLineChart({ labels, data, height = 220, fill = true, color = COLORS.evergreen }) {
  return (
    <div style={{ height }}>
      <Line
        data={{ labels, datasets: [{ data, borderColor: color, backgroundColor: color + '18', fill, tension: 0.25, pointRadius: 0, borderWidth: 2 }] }}
        options={{
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { x: { ticks: { color: COLORS.muted, maxTicksLimit: 8 }, grid: { display: false } }, y: AXIS_OPTS },
        }}
      />
    </div>
  );
}

export { PALETTE };
