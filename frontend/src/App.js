import React from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import ProtectedRoute from './auth/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CustomerMaster from './pages/CustomerMaster';
import CreatePO from './pages/CreatePO';
import POListing from './pages/POListing';
import PartMasterViewer from './pages/PartMasterViewer';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-header">
            <div className="sidebar-logo">G</div>
            <div className="sidebar-brand">
              <div className="sidebar-title">PO Manager</div>
              <div className="sidebar-subtitle">Enterprise Edition</div>
            </div>
          </div>
          <nav className="sidebar-nav">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span className="sidebar-icon">▢</span>
              <span>Dashboard</span>
            </NavLink>
            <NavLink
              to="/customers"
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span className="sidebar-icon">👤</span>
              <span>Customer Master</span>
            </NavLink>
            <NavLink
              to="/create-order"
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span className="sidebar-icon">＋</span>
              <span>Create New Order</span>
            </NavLink>
            <NavLink
              to="/orders"
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span className="sidebar-icon">📄</span>
              <span>Orders Listing</span>
            </NavLink>
            <NavLink
              to="/parts"
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span className="sidebar-icon">🧩</span>
              <span>Part Manager</span>
            </NavLink>
          </nav>
          <div className="sidebar-footer">
            <button type="button" className="sidebar-logout">
              <span className="sidebar-icon">⟵</span>
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Main column */}
        <div className="main-column">
          <header className="topbar">
            <div className="topbar-left">
              <div className="topbar-label">FINANCIAL YEAR:</div>
              <div className="topbar-year">2025–26</div>
            </div>
            <div className="topbar-right">
              <div className="topbar-search">
                <input
                  type="text"
                  placeholder="Search orders, customers..."
                  aria-label="Search"
                />
              </div>
              <div className="topbar-user">
                <span className="topbar-user-name">Admin</span>
                <div className="topbar-avatar">A</div>
              </div>
            </div>
          </header>

          <main className="app-main">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                path="/"
                element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
              />
              <Route
                path="/customers"
                element={<ProtectedRoute><CustomerMaster /></ProtectedRoute>}
              />
              <Route
                path="/create-order"
                element={<ProtectedRoute><CreatePO /></ProtectedRoute>}
              />
              <Route
                path="/orders"
                element={<ProtectedRoute><POListing /></ProtectedRoute>}
              />
              <Route
                path="/parts"
                element={<ProtectedRoute><PartMasterViewer /></ProtectedRoute>}
              />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
