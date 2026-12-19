import React from 'react';
import { useTheme } from '../context/ThemeContext.jsx';

const OPTIONS = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'Auto' },
];

export default function ThemeToggle() {
  const { pref, setPref } = useTheme();
  return (
    <div className="flex rounded-md bg-surfaceSunk p-0.5 text-[11.5px]" role="radiogroup" aria-label="Appearance">
      {OPTIONS.map(o => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={pref === o.id}
          title={o.id === 'system' ? 'Match your device setting' : `${o.label} mode`}
          onClick={() => setPref(o.id)}
          className={`flex-1 px-2 py-1 rounded transition ${pref === o.id ? 'bg-card text-text font-semibold shadow-soft' : 'text-muted hover:text-text'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
