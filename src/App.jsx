/**
 * Tamjeed's Frontend Implementation - SmartBank React Application
 * Approach: Modular component architecture with Context API for auth state, Axios-based API layer,
 * and React Router v6 for navigation. All components follow team conventions with Tailwind CSS styling.
 */

// ============================================================================
// FILE: src/App.jsx - Main Application Router Setup
// Owner: Tamjeed
// Description: Central routing configuration with protected routes for user/admin
// ============================================================================

/*
 * Time Complexity: O(1) - Route matching is constant time
 * Space Complexity: O(n) - Where n is the number of route components rendered
 */
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Auth Pages (Owned by Hamza)
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// User Pages (Owned by Tamjeed)
import Dashboard from './pages/user/Dashboard';
import Transfer from './pages/user/Transfer';
import Statement from './pages/user/Statement';
import LoanApply from './pages/user/LoanApply';

// Admin Pages (Owned by Other Members)
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import LoanApprovals from './pages/admin/LoanApprovals';
import FraudAlerts from './pages/admin/FraudAlerts';

// Shared Components
import ProtectedRoute from './components/ProtectedRoute';

/**
 * Main App Component - Routes Configuration
 * Handles all application navigation with role-based access control
 *
 * Edge Cases Handled:
 * - Unauthenticated users redirected to login
 * - Unauthorized role access redirected to appropriate dashboard
 * - Wildcard route handles 404 scenarios
 */
function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected User Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute role="user">
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/transfer"
            element={
              <ProtectedRoute role="user">
                <Transfer />
              </ProtectedRoute>
            }
          />
          <Route
            path="/statement"
            element={
              <ProtectedRoute role="user">
                <Statement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/loan-apply"
            element={
              <ProtectedRoute role="user">
                <LoanApply />
              </ProtectedRoute>
            }
          />

          {/* Protected Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute role="admin">
                <ManageUsers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/loans"
            element={
              <ProtectedRoute role="admin">
                <LoanApprovals />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/fraud"
            element={
              <ProtectedRoute role="admin">
                <FraudAlerts />
              </ProtectedRoute>
            }
          />

          {/* 404 Fallback - Redirect to appropriate dashboard */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
