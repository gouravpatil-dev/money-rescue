import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';
import ThemeToggle from './ThemeToggle.jsx';

// Grouped by what the person is trying to do, instead of one long list.
const NAV = [
  {
    section: 'Overview',
    items: [
      { to: '/', label: 'Dashboard', end: true },
      { to: '/review', label: 'Monthly review' },
    ],
  },
  {
    section: 'Your money',
    items: [
      { to: '/transactions', label: 'Transactions' },
      { to: '/upload', label: 'Add a statement' },
      { to: '/analysis', label: 'Analysis' },
      { to: '/recurring', label: 'Recurring payments' },
      { to: '/leaks', label: 'Money leaks' },
    ],
  },
  {
    section: 'Plan ahead',
    items: [
      { to: '/rescue', label: 'Rescue plan' },
      { to: '/budgets', label: 'Budgets' },
      { to: '/goals', label: 'Goals' },
      { to: '/networth', label: 'Net worth' },
      { to: '/reports', label: 'Reports' },
    ],
  },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  return (
    <div className="w-[232px] shrink-0 bg-bgElevated border-r border-border flex flex-col px-3 py-4 sticky top-0 h-screen overflow-y-auto">
      <div className="px-2 pb-3"><Logo /></div>
      {NAV.map(group => (
        <div key={group.section}>
          <div className="nav-section">{group.section}</div>
          {group.items.map(n => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `navitem ${isActive ? 'active' : ''}`}>
              {n.label}
            </NavLink>
          ))}
        </div>
      ))}
      <div className="flex-1 min-h-6" />
      <NavLink to="/settings" className={({ isActive }) => `navitem ${isActive ? 'active' : ''}`}>Settings &amp; privacy</NavLink>
      <div className="mx-1 mt-3"><ThemeToggle /></div>
      <div className="mx-1 mt-3 pt-3 border-t border-border flex items-center justify-between gap-2">
        <div className="text-[12.5px] text-text font-medium truncate">{user?.name}</div>
        <button onClick={logout} className="text-[12px] text-muted hover:text-bad transition shrink-0">Sign out</button>
      </div>
      <div className="mx-1 mt-2 text-[11px] leading-snug text-muted2">
        Your data stays in your account. We never ask for bank logins.
      </div>
    </div>
  );
}
