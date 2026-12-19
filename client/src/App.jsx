import React from 'react';
import { Routes, Route, Outlet, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Sidebar from './components/Sidebar.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Transactions from './pages/Transactions.jsx';
import Upload from './pages/Upload.jsx';
import Analysis from './pages/Analysis.jsx';
import Leaks from './pages/Leaks.jsx';
import Budgets from './pages/Budgets.jsx';
import Goals from './pages/Goals.jsx';
import NetWorth from './pages/NetWorth.jsx';
import Recurring from './pages/Recurring.jsx';
import MonthlyReview from './pages/MonthlyReview.jsx';
import Reports from './pages/Reports.jsx';
import RescuePlan from './pages/RescuePlan.jsx';
import Settings from './pages/Settings.jsx';
import { DataProvider, useData } from './context/DataContext.jsx';

function DataGate({ children }) {
  const { loadError, reloadAll } = useData();
  if (loadError) {
    return (
      <div className="empty-state">
        <h4 className="text-text text-[15px] font-bold mb-1.5">Couldn't load your data</h4>
        <p className="text-sm mb-4">{loadError}</p>
        <button className="btn btn-primary" onClick={reloadAll}>Try again</button>
      </div>
    );
  }
  return children;
}

// One DataProvider shared by every signed-in page. Previously each route mounted its
// own provider, so every click in the sidebar re-downloaded all of the account's data
// and flashed a loading screen.
function PrivateLayout() {
  return (
    <ProtectedRoute>
      <DataProvider>
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex-1 min-w-0 p-7 md:p-8 pb-16 max-w-[1240px]"><DataGate><Outlet /></DataGate></div>
        </div>
      </DataProvider>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route element={<PrivateLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="upload" element={<Upload />} />
        <Route path="analysis" element={<Analysis />} />
        <Route path="leaks" element={<Leaks />} />
        <Route path="budgets" element={<Budgets />} />
        <Route path="goals" element={<Goals />} />
        <Route path="networth" element={<NetWorth />} />
        <Route path="recurring" element={<Recurring />} />
        <Route path="review" element={<MonthlyReview />} />
        <Route path="reports" element={<Reports />} />
        <Route path="rescue" element={<RescuePlan />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
