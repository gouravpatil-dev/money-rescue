import React, { createContext, useContext, useEffect, useState } from 'react';
import { paletteFor } from '../lib/palette.js';

const ThemeContext = createContext(null);
const KEY = 'mr-theme';

// 'system' follows the device's light/dark setting; 'light' and 'dark' are fixed choices.
function readPref() {
  try { return localStorage.getItem(KEY) || 'system'; } catch { return 'system'; }
}
function systemTheme() {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }) {
  const [pref, setPref] = useState(readPref);
  const [sys, setSys] = useState(systemTheme);
  const theme = pref === 'system' ? sys : pref;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const on = () => setSys(mq.matches ? 'dark' : 'light');
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const choose = (p) => {
    setPref(p);
    try { localStorage.setItem(KEY, p); } catch { /* private mode: just don't remember */ }
  };

  return <ThemeContext.Provider value={{ pref, theme, setPref: choose }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

// Chart colours for the current theme.
export function usePalette() {
  return paletteFor(useContext(ThemeContext)?.theme);
}
