import React from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext.jsx';
import { budgetStatus } from '../lib/analysis.js';
import { fmtINR, todayISO } from '../lib/format.js';
import { CSS as COLORS } from '../lib/palette.js';

// Dashboard summary of this month's budget: what's left, and what that means per day.
export default function BudgetCard() {
  const { transactions, budgets, overallBudget } = useData();

  if (!overallBudget && !Object.keys(budgets).length) {
    return (
      <div className="card mb-4 flex items-center justify-between flex-wrap gap-3">
        <div className="text-[13.5px] text-muted">Set a monthly budget to see how much you can spend each day.</div>
        <Link to="/budgets" className="btn btn-sm">Set a budget</Link>
      </div>
    );
  }

  const { spent, remaining, daysLeft, perDay, alerts, hasSpending } = budgetStatus(transactions, overallBudget, budgets, todayISO());
  const over = remaining !== null && remaining < 0;
  const pct = overallBudget ? spent / overallBudget * 100 : 0;
  const lastDay = daysLeft === 1;

  return (
    <div className="card mb-4">
      <div className="flex items-start justify-between gap-3">
        <div className="card-title">{overallBudget ? (over ? 'Over budget this month' : 'Left to spend this month') : 'Budgets this month'}</div>
        <Link to="/budgets" className="text-xs text-accent font-medium shrink-0">Edit budgets</Link>
      </div>

      {overallBudget ? (
        <>
          <div className="flex items-baseline gap-x-3 flex-wrap mb-2.5">
            <span className={`stat-value ${over ? 'text-bad' : ''}`}>{fmtINR(Math.abs(remaining))}</span>
            <span className="text-[13.5px] text-muted">
              {lastDay ? 'Today is the last day of the month' : perDay > 0 ? `About ${fmtINR(perDay)} a day for the ${daysLeft} days left` : `${daysLeft} days left in the month`}
            </span>
          </div>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${Math.min(100, pct)}%`, background: over ? COLORS.bad : pct >= 75 ? COLORS.warn : undefined }} /></div>
          <div className="text-xs text-muted mt-1.5">{fmtINR(spent)} of {fmtINR(overallBudget)} spent</div>
        </>
      ) : null}

      {alerts.length ? (
        <div className={`flex gap-2 flex-wrap ${overallBudget ? 'mt-3' : ''}`}>
          {alerts.map(a => (
            <span key={a.category} className={`pill ${a.spent > a.limit ? 'pill-bad' : 'pill-warn'}`}>
              {a.category}: {a.spent > a.limit ? `${fmtINR(a.spent - a.limit)} over` : `${fmtINR(a.limit - a.spent)} left`}
            </span>
          ))}
        </div>
      ) : (!overallBudget && hasSpending ? <div className="text-[13.5px] text-muted">All your category budgets are on track.</div> : null)}

      {!hasSpending ? (
        <div className="text-xs text-muted mt-2">No spending recorded this month yet. <Link to="/upload" className="text-accent font-medium">Add your latest statement</Link> to keep this accurate.</div>
      ) : null}
    </div>
  );
}
