import React from 'react';
import { Chart as ChartJS, ArcElement, BarElement, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend, Filler } from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import { usePalette } from '../context/ThemeContext.jsx';

ChartJS.register(ArcElement, BarElement, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend, Filler);
ChartJS.defaults.font.family = '"Public Sans Variable", system-ui, sans-serif';

// Shared look for every chart, in the current theme's colours.
function useChartStyle() {
  const { COLORS, PALETTE } = usePalette();
  const tooltip = { backgroundColor: COLORS.tooltip, titleColor: '#F5F3EE', bodyColor: '#F5F3EE', padding: 10, cornerRadius: 6 };
  const axis = { ticks: { color: COLORS.muted }, grid: { color: COLORS.grid }, border: { color: COLORS.grid } };
  const axisNoGrid = { ticks: { color: COLORS.muted }, grid: { display: false }, border: { color: COLORS.grid } };
  return { COLORS, PALETTE, tooltip, axis, axisNoGrid };
}

export function DonutChart({ labels, data, height = 220 }) {
  const { COLORS, PALETTE, tooltip } = useChartStyle();
  return (
    <div style={{ height }}>
      <Doughnut
        data={{ labels, datasets: [{ data, backgroundColor: PALETTE, borderWidth: 2, borderColor: COLORS.surface }] }}
        options={{ maintainAspectRatio: false, cutout: '65%', plugins: { tooltip, legend: { position: 'bottom', labels: { color: COLORS.muted, boxWidth: 10, font: { size: 11 } } } } }}
      />
    </div>
  );
}

export function GroupedBarChart({ labels, datasets, height = 220, horizontal = false }) {
  const { COLORS, PALETTE, tooltip, axis, axisNoGrid } = useChartStyle();
  return (
    <div style={{ height }}>
      <Bar
        data={{ labels, datasets: datasets.map((d, i) => ({ ...d, backgroundColor: d.backgroundColor || PALETTE[i % PALETTE.length], borderRadius: 3, maxBarThickness: 36 })) }}
        options={{
          indexAxis: horizontal ? 'y' : 'x',
          maintainAspectRatio: false,
          plugins: { tooltip, legend: { display: datasets.length > 1, labels: { color: COLORS.muted } } },
          scales: horizontal ? { x: axis, y: axisNoGrid } : { x: axisNoGrid, y: axis },
        }}
      />
    </div>
  );
}

export function TrendLineChart({ labels, data, height = 220, fill = true, color }) {
  const { COLORS, tooltip, axis } = useChartStyle();
  const c = color || COLORS.evergreen;
  return (
    <div style={{ height }}>
      <Line
        data={{ labels, datasets: [{ data, borderColor: c, backgroundColor: c + '1F', fill, tension: 0.25, pointRadius: 0, borderWidth: 2 }] }}
        options={{
          maintainAspectRatio: false,
          plugins: { tooltip, legend: { display: false } },
          scales: { x: { ticks: { color: COLORS.muted, maxTicksLimit: 8 }, grid: { display: false }, border: { color: COLORS.grid } }, y: axis },
        }}
      />
    </div>
  );
}
