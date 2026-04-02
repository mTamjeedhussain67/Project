// ============================================================================
// FILE: src/components/ProtectedRoute.jsx - Route Protection Component
// Owner: Tamjeed (Shared Component)
// Description: HOC for protecting routes based on authentication and role
// ============================================================================

/*
 * Time Complexity: O(1) - Single authentication check and conditional render
 * Space Complexity: O(1) - Fixed memory for component state
 */
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute Component
 * Wraps protected pages and redirects unauthorized users
 *
 * @param {Object} props
 * @param {ReactNode} props.children - Child components to render if authorized
 * @param {string} [props.role] - Optional required role ('admin' or 'user')
 *
 * Edge Cases Handled:
 * - No token (redirect to login)
 * - Token present but role mismatch (redirect to appropriate dashboard)
 * - Loading state during auth check
 */
const ProtectedRoute = ({ children, role }) => {
  const { isAuthenticated, user, loading } = useAuth();

  // Show loading state during auth check
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Redirect to appropriate dashboard if role doesn't match
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  return children;
};

export default ProtectedRoute;
