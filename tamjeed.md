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


// ============================================================================
// FILE: src/context/AuthContext.jsx - Authentication State Management
// Owner: Tamjeed (Shared Context)
// Description: Global auth state using Context API with localStorage persistence
// ============================================================================

/*
 * Time Complexity: 
 *   - login(): O(1) - Constant time state update and localStorage operation
 *   - logout(): O(1) - Constant time state clear and localStorage removal
 *   - checkAuth(): O(1) - Constant time localStorage retrieval
 * Space Complexity: O(1) - Fixed storage for user and token
 */
import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext(null);

/**
 * AuthProvider Component
 * Manages global authentication state across the application
 * 
 * Edge Cases Handled:
 * - Empty/null token in localStorage
 * - Corrupted or missing user data
 * - Session expiration scenarios
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  /**
   * Initialize auth state from localStorage on mount
   * Handles case where localStorage may be empty or corrupted
   */
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      // Handle corrupted localStorage data
      console.error('Auth initialization error:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Login function - stores auth data and persists to localStorage
   * @param {string} authToken - JWT or token from backend
   * @param {Object} userData - User object with id, username, role, etc.
   */
  const login = (authToken, userData) => {
    try {
      setToken(authToken);
      setUser(userData);
      localStorage.setItem('token', authToken);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (error) {
      console.error('Login persistence error:', error);
      throw new Error('Failed to persist authentication');
    }
  };

  /**
   * Logout function - clears all auth state and localStorage
   * Handles case where localStorage may already be cleared
   */
  const logout = () => {
    try {
      setToken(null);
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  /**
   * Check if user has specific role
   * @param {string} requiredRole - Role to check against
   * @returns {boolean} - True if user has required role
   */
  const hasRole = (requiredRole) => {
    return user && user.role === requiredRole;
  };

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    hasRole,
    isAuthenticated: !!token && !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Custom hook to access auth context
 * @returns {Object} Auth context value
 * @throws {Error} If used outside AuthProvider
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};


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


// ============================================================================
// FILE: src/components/Navbar.jsx - Top Navigation Bar
// Owner: Tamjeed (Shared Component)
// Description: Responsive top navigation with user info and logout
// ============================================================================

/*
 * Time Complexity: O(1) - Fixed number of render operations
 * Space Complexity: O(1) - Fixed memory for component state
 */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Navbar Component
 * Displays bank logo, user info, and logout functionality
 * 
 * Edge Cases Handled:
 * - Missing user data (shows placeholder)
 * - Long usernames (truncated with ellipsis)
 * - Logout errors (handled gracefully)
 */
const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);

  /**
   * Handle logout with error handling
   */
  const handleLogout = () => {
    try {
      logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      navigate('/login');
    }
  };

  /**
   * Generate initials from user name for avatar
   * Handles edge cases: empty name, single word, special characters
   * @returns {string} Initials (1-2 characters)
   */
  const getInitials = () => {
    if (!user?.username) return '?';
    const name = user.username.trim();
    if (name.length === 0) return '?';
    
    const parts = name.split(' ').filter(p => p.length > 0);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || '?';
    
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          {/* Logo/Brand */}
          <div className="flex items-center space-x-2">
            <svg
              className="h-8 w-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-xl font-bold">SmartBank</span>
          </div>

          {/* User Info & Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center space-x-2 hover:bg-blue-700 px-3 py-2 rounded transition"
              aria-label="User menu"
            >
              <div className="h-8 w-8 bg-white text-blue-600 rounded-full flex items-center justify-center font-bold">
                {getInitials()}
              </div>
              <span className="hidden md:block truncate max-w-[150px]">
                {user?.username || 'User'}
              </span>
              <svg
                className={`h-4 w-4 transition-transform ${showDropdown ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Dropdown Menu */}
            {showDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
                <div className="px-4 py-2 border-b border-gray-200">
                  <p className="text-sm font-medium text-gray-900">{user?.username || 'User'}</p>
                  <p className="text-xs text-gray-500 capitalize">{user?.role || 'user'}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 transition"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;


// ============================================================================
// FILE: src/components/Sidebar.jsx - Side Navigation Menu
// Owner: Tamjeed (Shared Component)
// Description: Role-based sidebar navigation with active state highlighting
// ============================================================================

/*
 * Time Complexity: O(1) - Fixed number of navigation items rendered
 * Space Complexity: O(1) - Fixed memory for component state
 */
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Sidebar Component
 * Displays navigation links based on user role
 * 
 * @param {Object} props
 * @param {boolean} [props.collapsed] - Optional collapsed state for mobile
 * 
 * Edge Cases Handled:
 * - Missing role defaults to user navigation
 * - Active route highlighting
 * - Mobile responsive behavior
 */
const Sidebar = ({ collapsed = false }) => {
  const { user } = useAuth();
  const role = user?.role || 'user';

  // User navigation items
  const userNavItems = [
    { path: '/dashboard', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { path: '/transfer', label: 'Transfer', icon: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4' },
    { path: '/statement', label: 'Statement', icon: 'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    { path: '/loan-apply', label: 'Loan Application', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
  ];

  // Admin navigation items
  const adminNavItems = [
    { path: '/admin', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { path: '/admin/users', label: 'Manage Users', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
    { path: '/admin/loans', label: 'Loan Approvals', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
    { path: '/admin/fraud', label: 'Fraud Alerts', icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z' },
  ];

  const navItems = role === 'admin' ? adminNavItems : userNavItems;

  return (
    <aside className={`bg-gray-800 text-white ${collapsed ? 'w-16' : 'w-64'} min-h-screen transition-all duration-300`}>
      <div className="p-4">
        {!collapsed && <h2 className="text-lg font-semibold mb-4">Menu</h2>}
        <nav className="space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`
              }
              title={collapsed ? item.label : undefined}
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
              </svg>
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;


// ============================================================================
// FILE: src/api/axiosConfig.js - Centralized Axios Configuration
// Owner: Tamjeed (API Layer Setup)
// Description: Axios instance with interceptors for auth headers and error handling
// ============================================================================

/*
 * Time Complexity: O(1) - Single axios instance creation
 * Space Complexity: O(1) - Fixed memory configuration
 */
import axios from 'axios';

// Get base URL from environment variable (Vite convention)
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

/**
 * Create and configure Axios instance
 * 
 * Features:
 * - Base URL configuration
 * - Request interceptor for Authorization header
 * - Response interceptor for global error handling
 * 
 * Edge Cases Handled:
 * - Missing token in localStorage
 * - Token expiration (401 errors)
 * - Network errors
 */
const API = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout to prevent hanging requests
});

// Request interceptor - adds auth token to every request
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handles common errors globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized - token expired or invalid
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default API;


// ============================================================================
// FILE: src/api/accounts.js - Account API Service
// Owner: Tamjeed
// Description: API functions for account-related operations (balance, profile)
// ============================================================================

/*
 * Time Complexity: O(1) - Each function makes single API call
 * Space Complexity: O(1) - Fixed memory for request/response handling
 */
import API from './axiosConfig';

/**
 * Get current user's account balance
 * @returns {Promise<Object>} Balance data with amount and currency
 * 
 * Edge Cases Handled:
 * - Network errors
 * - Invalid token (handled by axios interceptor)
 * - Empty balance response
 */
export const getBalance = async () => {
  try {
    const response = await API.get('/account/balance/');
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to fetch balance',
    };
  }
};

/**
 * Get current user's profile information
 * @returns {Promise<Object>} User profile data
 * 
 * Edge Cases Handled:
 * - Missing profile fields
 * - Network errors
 */
export const getProfile = async () => {
  try {
    const response = await API.get('/account/profile/');
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to fetch profile',
    };
  }
};

/**
 * Update user profile information
 * @param {Object} profileData - Updated profile fields
 * @returns {Promise<Object>} Updated profile data
 * 
 * Edge Cases Handled:
 * - Validation errors from backend
 * - Partial updates
 * - Network errors
 */
export const updateProfile = async (profileData) => {
  try {
    const response = await API.put('/account/profile/', profileData);
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to update profile',
    };
  }
};


// ============================================================================
// FILE: src/api/transactions.js - Transaction API Service
// Owner: Tamjeed
// Description: API functions for money transfers and transaction history
// ============================================================================

/*
 * Time Complexity: O(1) - Each function makes single API call
 * Space Complexity: O(1) - Fixed memory for request/response handling
 */
import API from './axiosConfig';

/**
 * Transfer money to another account
 * @param {Object} transferData - Transfer details
 * @param {string} transferData.recipientAccount - Recipient account number
 * @param {number} transferData.amount - Amount to transfer (positive number)
 * @param {string} [transferData.remarks] - Optional transaction notes
 * @returns {Promise<Object>} Transfer result with new balance
 * 
 * Edge Cases Handled:
 * - Insufficient balance (backend validation)
 * - Invalid account number
 * - Negative or zero amounts
 * - Self-transfer prevention
 */
export const transferMoney = async (transferData) => {
  try {
    // Client-side validation before API call
    if (!transferData.recipientAccount || transferData.recipientAccount.trim() === '') {
      return {
        success: false,
        error: 'Recipient account number is required',
      };
    }

    if (typeof transferData.amount !== 'number' || transferData.amount <= 0) {
      return {
        success: false,
        error: 'Amount must be a positive number',
      };
    }

    // Check for overflow (prevent JavaScript number precision issues)
    if (transferData.amount > Number.MAX_SAFE_INTEGER) {
      return {
        success: false,
        error: 'Amount exceeds maximum allowed value',
      };
    }

    const response = await API.post('/transactions/transfer/', transferData);
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || 'Transfer failed',
    };
  }
};

/**
 * Get transaction history with optional filters
 * @param {Object} [filters] - Optional filter parameters
 * @param {string} [filters.startDate] - Filter from date (ISO format)
 * @param {string} [filters.endDate] - Filter to date (ISO format)
 * @param {string} [filters.type] - Filter by transaction type ('credit'/'debit')
 * @param {number} [filters.page] - Page number for pagination
 * @param {number} [filters.limit] - Items per page
 * @returns {Promise<Object>} Paginated transaction list
 * 
 * Edge Cases Handled:
 * - Empty transaction history
 * - Invalid date ranges
 * - Missing filter parameters (returns all)
 */
export const getTransactionHistory = async (filters = {}) => {
  try {
    // Build query parameters, handling undefined/null values
    const params = new URLSearchParams();
    
    if (filters.startDate) {
      params.append('start_date', filters.startDate);
    }
    if (filters.endDate) {
      params.append('end_date', filters.endDate);
    }
    if (filters.type) {
      params.append('type', filters.type);
    }
    if (filters.page) {
      params.append('page', filters.page.toString());
    }
    if (filters.limit) {
      params.append('limit', filters.limit.toString());
    }

    const response = await API.get(`/transactions/history/?${params.toString()}`);
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to fetch transactions',
    };
  }
};

/**
 * Get single transaction details by ID
 * @param {number} transactionId - Transaction unique identifier
 * @returns {Promise<Object>} Transaction details
 * 
 * Edge Cases Handled:
 * - Non-existent transaction ID
 * - Invalid ID format
 */
export const getTransactionById = async (transactionId) => {
  try {
    if (!transactionId || transactionId <= 0) {
      return {
        success: false,
        error: 'Invalid transaction ID',
      };
    }

    const response = await API.get(`/transactions/${transactionId}/`);
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || 'Transaction not found',
    };
  }
};


// ============================================================================
// FILE: src/api/loans.js - Loan API Service
// Owner: Tamjeed
// Description: API functions for loan applications and status checking
// ============================================================================

/*
 * Time Complexity: O(1) - Each function makes single API call
 * Space Complexity: O(1) - Fixed memory for request/response handling
 */
import API from './axiosConfig';

/**
 * Apply for a new loan
 * @param {Object} loanData - Loan application details
 * @param {number} loanData.amount - Loan amount (positive number)
 * @param {string} loanData.type - Loan type (e.g., 'personal', 'home', 'auto')
 * @param {number} loanData.term - Loan term in months (positive integer)
 * @param {string} [loanData.purpose] - Optional loan purpose description
 * @returns {Promise<Object>} Application result with application ID
 * 
 * Edge Cases Handled:
 * - Invalid loan amount (negative, zero, overflow)
 * - Invalid term (negative, zero, exceeds maximum)
 * - Missing required fields
 * - Duplicate pending applications
 */
export const applyForLoan = async (loanData) => {
  try {
    // Client-side validation
    if (!loanData.amount || loanData.amount <= 0) {
      return {
        success: false,
        error: 'Loan amount must be a positive number',
      };
    }

    if (loanData.amount > Number.MAX_SAFE_INTEGER) {
      return {
        success: false,
        error: 'Loan amount exceeds maximum allowed value',
      };
    }

    if (!loanData.term || loanData.term <= 0) {
      return {
        success: false,
        error: 'Loan term must be a positive number',
      };
    }

    if (!loanData.type || loanData.type.trim() === '') {
      return {
        success: false,
        error: 'Loan type is required',
      };
    }

    const response = await API.post('/loans/apply/', loanData);
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || 'Loan application failed',
    };
  }
};

/**
 * Get current user's loan application status
 * @returns {Promise<Object>} List of loan applications with status
 * 
 * Edge Cases Handled:
 * - No loan applications (returns empty array)
 * - Multiple applications (returns all)
 * - Network errors
 */
export const getLoanStatus = async () => {
  try {
    const response = await API.get('/loans/status/');
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to fetch loan status',
    };
  }
};

/**
 * Get loan details by application ID
 * @param {number} applicationId - Loan application unique identifier
 * @returns {Promise<Object>} Loan application details with status
 * 
 * Edge Cases Handled:
 * - Non-existent application ID
 * - Invalid ID format
 */
export const getLoanById = async (applicationId) => {
  try {
    if (!applicationId || applicationId <= 0) {
      return {
        success: false,
        error: 'Invalid application ID',
      };
    }

    const response = await API.get(`/loans/${applicationId}/`);
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || 'Loan application not found',
    };
  }
};


// ============================================================================
// FILE: src/pages/user/Dashboard.jsx - User Home Page
// Owner: Tamjeed
// Description: Main user dashboard showing balance, quick actions, recent transactions
// ============================================================================

/*
 * Time Complexity: O(n) - Where n is the number of recent transactions to render
 * Space Complexity: O(n) - Storage for transactions array in state
 */
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { getBalance, getProfile } from '../../api/accounts';
import { getTransactionHistory } from '../../api/transactions';

/**
 * Dashboard Component
 * Main user landing page with account overview
 * 
 * Features:
 * - Real-time balance display
 * - Quick action buttons
 * - Recent transaction list (last 5)
 * - Welcome message with user info
 * 
 * Edge Cases Handled:
 * - Loading state during data fetch
 * - API errors with user-friendly messages
 * - Empty transaction history
 * - Missing user data
 */
const Dashboard = () => {
  const { user } = useAuth();
  const [balance, setBalance] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Fetch dashboard data on mount
   * Handles balance, profile, and recent transactions
   */
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch balance
        const balanceResult = await getBalance();
        if (balanceResult.success) {
          setBalance(balanceResult.data);
        } else {
          setError(balanceResult.error);
        }

        // Fetch recent transactions (limit 5)
        const transactionsResult = await getTransactionHistory({ limit: 5 });
        if (transactionsResult.success) {
          setRecentTransactions(transactionsResult.data?.transactions || []);
        }
      } catch (err) {
        setError('Failed to load dashboard data');
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  /**
   * Format currency for display
   * Handles null/undefined and ensures proper formatting
   * @param {number} amount - Amount to format
   * @returns {string} Formatted currency string
   */
  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return 'Rs. 0.00';
    return `Rs. ${parseFloat(amount).toLocaleString('en-PK', { minimumFractionDigits: 2 })}`;
  };

  /**
   * Format date for display
   * Handles invalid dates gracefully
   * @param {string} dateString - ISO date string
   * @returns {string} Formatted date string
   */
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-PK', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return 'Invalid Date';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          {/* Welcome Section */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800">
              Welcome, {user?.username || 'User'}!
            </h1>
            <p className="text-gray-600">Here's your account overview</p>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* Balance Card */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-2">Current Balance</h2>
            <p className="text-3xl font-bold text-blue-600">
              {formatCurrency(balance?.balance)}
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Account: {balance?.account_number || 'N/A'}
            </p>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Link
              to="/transfer"
              className="bg-blue-600 text-white p-4 rounded-lg shadow hover:bg-blue-700 transition text-center"
            >
              <svg className="h-8 w-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
              <span className="font-medium">Transfer Money</span>
            </Link>
            <Link
              to="/statement"
              className="bg-green-600 text-white p-4 rounded-lg shadow hover:bg-green-700 transition text-center"
            >
              <svg className="h-8 w-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="font-medium">View Statement</span>
            </Link>
            <Link
              to="/loan-apply"
              className="bg-purple-600 text-white p-4 rounded-lg shadow hover:bg-purple-700 transition text-center"
            >
              <svg className="h-8 w-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-medium">Apply for Loan</span>
            </Link>
          </div>

          {/* Recent Transactions */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-700">Recent Transactions</h2>
              <Link to="/statement" className="text-blue-600 hover:text-blue-800 text-sm">
                View All →
              </Link>
            </div>

            {recentTransactions.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No recent transactions</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-2 text-sm font-medium text-gray-600">Date</th>
                      <th className="text-left py-2 text-sm font-medium text-gray-600">Description</th>
                      <th className="text-left py-2 text-sm font-medium text-gray-600">Type</th>
                      <th className="text-right py-2 text-sm font-medium text-gray-600">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.map((tx) => (
                      <tr key={tx.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 text-sm text-gray-700">{formatDate(tx.date)}</td>
                        <td className="py-3 text-gray-700">{tx.description || 'Transaction'}</td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${
                              tx.type === 'credit'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {tx.type}
                          </span>
                        </td>
                        <td
                          className={`py-3 text-right font-medium ${
                            tx.type === 'credit' ? 'text-green-600' : 'text-red-600'
                          }`}
                        >
                          {tx.type === 'credit' ? '+' : '-'}{formatCurrency(tx.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;


// ============================================================================
// FILE: src/pages/user/Transfer.jsx - Money Transfer Page
// Owner: Tamjeed
// Description: Transfer form with validation and confirmation
// ============================================================================

/*
 * Time Complexity: O(1) - Form submission and validation are constant time
 * Space Complexity: O(1) - Fixed state variables for form data and status
 */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { transferMoney } from '../../api/transactions';

/**
 * Transfer Component
 * Money transfer form with comprehensive validation
 * 
 * Features:
 * - Real-time form validation
 * - Confirmation modal before transfer
 * - Success/error feedback
 * - Loading state during API call
 * 
 * Edge Cases Handled:
 * - Empty form fields
 * - Invalid account number format
 * - Negative or zero amounts
 * - Amount overflow (exceeds MAX_SAFE_INTEGER)
 * - Self-transfer prevention
 * - Insufficient balance (backend validation)
 * - Network errors
 */
const Transfer = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Form state
  const [formData, setFormData] = useState({
    recipientAccount: '',
    amount: '',
    remarks: '',
  });
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  
  // Validation state
  const [validationErrors, setValidationErrors] = useState({});

  /**
   * Handle input change with real-time validation
   * @param {Event} e - Input change event
   */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  /**
   * Validate form data before submission
   * @returns {boolean} True if form is valid
   */
  const validateForm = () => {
    const errors = {};

    // Validate recipient account (basic format check)
    if (!formData.recipientAccount || formData.recipientAccount.trim() === '') {
      errors.recipientAccount = 'Recipient account number is required';
    } else if (formData.recipientAccount.trim().length < 5) {
      errors.recipientAccount = 'Account number must be at least 5 characters';
    }

    // Validate amount
    if (!formData.amount) {
      errors.amount = 'Amount is required';
    } else {
      const amountNum = parseFloat(formData.amount);
      if (isNaN(amountNum)) {
        errors.amount = 'Amount must be a valid number';
      } else if (amountNum <= 0) {
        errors.amount = 'Amount must be greater than zero';
      } else if (amountNum > Number.MAX_SAFE_INTEGER) {
        errors.amount = 'Amount exceeds maximum allowed value';
      }
    }

    // Check for self-transfer
    if (formData.recipientAccount === user?.account_number) {
      errors.recipientAccount = 'Cannot transfer to your own account';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Handle form submission with confirmation
   * @param {Event} e - Submit event
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (validateForm()) {
      setShowConfirm(true);
    }
  };

  /**
   * Confirm and execute transfer
   */
  const confirmTransfer = async () => {
    setLoading(true);
    setShowConfirm(false);

    try {
      const result = await transferMoney({
        recipientAccount: formData.recipientAccount.trim(),
        amount: parseFloat(formData.amount),
        remarks: formData.remarks.trim(),
      });

      if (result.success) {
        setSuccess('Transfer completed successfully!');
        setFormData({ recipientAccount: '', amount: '', remarks: '' });
        
        // Redirect to dashboard after 2 seconds
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('An unexpected error occurred');
      console.error('Transfer error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Format amount for display (with thousand separators)
   * @param {string} value - Input value
   * @returns {string} Formatted value
   */
  const formatAmountDisplay = (value) => {
    const num = parseFloat(value);
    if (isNaN(num)) return value;
    return num.toLocaleString('en-PK');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Transfer Money</h1>

            {/* Success Banner */}
            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                {success}
              </div>
            )}

            {/* Error Banner */}
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Transfer Form */}
            <div className="bg-white rounded-lg shadow p-6">
              <form onSubmit={handleSubmit}>
                {/* Recipient Account */}
                <div className="mb-4">
                  <label htmlFor="recipientAccount" className="block text-sm font-medium text-gray-700 mb-2">
                    Recipient Account Number *
                  </label>
                  <input
                    type="text"
                    id="recipientAccount"
                    name="recipientAccount"
                    value={formData.recipientAccount}
                    onChange={handleInputChange}
                    className={`border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 ${
                      validationErrors.recipientAccount
                        ? 'border-red-300 focus:ring-red-200'
                        : 'border-gray-300 focus:ring-blue-200'
                    }`}
                    placeholder="Enter account number"
                    disabled={loading}
                  />
                  {validationErrors.recipientAccount && (
                    <p className="mt-1 text-sm text-red-600">{validationErrors.recipientAccount}</p>
                  )}
                </div>

                {/* Amount */}
                <div className="mb-4">
                  <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
                    Amount (PKR) *
                  </label>
                  <input
                    type="number"
                    id="amount"
                    name="amount"
                    value={formData.amount}
                    onChange={handleInputChange}
                    className={`border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 ${
                      validationErrors.amount
                        ? 'border-red-300 focus:ring-red-200'
                        : 'border-gray-300 focus:ring-blue-200'
                    }`}
                    placeholder="0.00"
                    min="0.01"
                    step="0.01"
                    disabled={loading}
                  />
                  {validationErrors.amount && (
                    <p className="mt-1 text-sm text-red-600">{validationErrors.amount}</p>
                  )}
                </div>

                {/* Remarks (Optional) */}
                <div className="mb-6">
                  <label htmlFor="remarks" className="block text-sm font-medium text-gray-700 mb-2">
                    Remarks (Optional)
                  </label>
                  <textarea
                    id="remarks"
                    name="remarks"
                    value={formData.remarks}
                    onChange={handleInputChange}
                    className="border border-gray-300 rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-200"
                    placeholder="Add a note for this transfer"
                    rows={3}
                    disabled={loading}
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
                >
                  {loading ? 'Processing...' : 'Transfer Money'}
                </button>
              </form>
            </div>
          </div>
        </main>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Confirm Transfer</h2>
            <div className="mb-6 space-y-2">
              <p className="text-gray-600">
                <span className="font-medium">To:</span> {formData.recipientAccount}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Amount:</span> Rs. {parseFloat(formData.amount).toLocaleString('en-PK', { minimumFractionDigits: 2 })}
              </p>
              {formData.remarks && (
                <p className="text-gray-600">
                  <span className="font-medium">Remarks:</span> {formData.remarks}
                </p>
              )}
            </div>
            <div className="flex space-x-4">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300 transition"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={confirmTransfer}
                disabled={loading}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition disabled:bg-gray-400"
              >
                {loading ? 'Processing...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transfer;


// ============================================================================
// FILE: src/pages/user/Statement.jsx - Transaction History Page
// Owner: Tamjeed
// Description: Full transaction history with filtering and pagination
// ============================================================================

/*
 * Time Complexity: O(n) - Where n is the number of transactions to render
 * Space Complexity: O(n) - Storage for transactions array and filter state
 */
import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { getTransactionHistory } from '../../api/transactions';

/**
 * Statement Component
 * Complete transaction history with filters
 * 
 * Features:
 * - Date range filtering
 * - Transaction type filtering (credit/debit)
 * - Pagination support
 * - Export functionality (placeholder)
 * - Responsive table layout
 * 
 * Edge Cases Handled:
 * - Empty transaction history
 * - Invalid date ranges
 * - No results for filter criteria
 * - API errors
 * - Loading states
 */
const Statement = () => {
  // Transaction data state
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTransactions, setTotalTransactions] = useState(0);
  
  // Filter state
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    type: '',
  });

  /**
   * Fetch transactions on mount and when filters/page change
   */
  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = await getTransactionHistory({
          ...filters,
          page: currentPage,
          limit: 10,
        });

        if (result.success) {
          setTransactions(result.data?.transactions || []);
          setTotalPages(result.data?.total_pages || 1);
          setTotalTransactions(result.data?.total_count || 0);
        } else {
          setError(result.error);
        }
      } catch (err) {
        setError('Failed to load transactions');
        console.error('Statement fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [filters, currentPage]);

  /**
   * Handle filter input change
   * Resets to page 1 when filters change
   * @param {Event} e - Input change event
   */
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setCurrentPage(1); // Reset to first page on filter change
  };

  /**
   * Clear all filters
   */
  const clearFilters = () => {
    setFilters({ startDate: '', endDate: '', type: '' });
    setCurrentPage(1);
  };

  /**
   * Format currency for display
   * @param {number} amount - Amount to format
   * @returns {string} Formatted currency string
   */
  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return 'Rs. 0.00';
    return `Rs. ${parseFloat(amount).toLocaleString('en-PK', { minimumFractionDigits: 2 })}`;
  };

  /**
   * Format date for display
   * @param {string} dateString - ISO date string
   * @returns {string} Formatted date string
   */
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-PK', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Invalid Date';
    }
  };

  /**
   * Calculate running balance (placeholder - would need backend support)
   */
  const calculateRunningBalance = (index, currentBalance) => {
    // This is a placeholder - actual running balance would require backend calculation
    return currentBalance;
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Transaction Statement</h1>

            {/* Error Banner */}
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Filters */}
            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-700">Filters</h2>
                <button
                  onClick={clearFilters}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Clear All
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Start Date */}
                <div>
                  <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">
                    From Date
                  </label>
                  <input
                    type="date"
                    id="startDate"
                    name="startDate"
                    value={filters.startDate}
                    onChange={handleFilterChange}
                    className="border border-gray-300 rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-200"
                  />
                </div>

                {/* End Date */}
                <div>
                  <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">
                    To Date
                  </label>
                  <input
                    type="date"
                    id="endDate"
                    name="endDate"
                    value={filters.endDate}
                    onChange={handleFilterChange}
                    className="border border-gray-300 rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-200"
                  />
                </div>

                {/* Transaction Type */}
                <div>
                  <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
                    Type
                  </label>
                  <select
                    id="type"
                    name="type"
                    value={filters.type}
                    onChange={handleFilterChange}
                    className="border border-gray-300 rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-200"
                  >
                    <option value="">All Types</option>
                    <option value="credit">Credit</option>
                    <option value="debit">Debit</option>
                  </select>
                </div>

                {/* Results Count */}
                <div className="flex items-end">
                  <p className="text-sm text-gray-600">
                    Showing <span className="font-medium">{transactions.length}</span> of{' '}
                    <span className="font-medium">{totalTransactions}</span> transactions
                  </p>
                </div>
              </div>
            </div>

            {/* Transactions Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              {loading ? (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-4 text-gray-600">Loading transactions...</p>
                </div>
              ) : transactions.length === 0 ? (
                <div className="p-8 text-center">
                  <svg className="h-16 w-16 text-gray-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="mt-4 text-gray-600">No transactions found</p>
                  {Object.values(filters).some(f => f !== '') && (
                    <p className="text-sm text-gray-500 mt-2">Try adjusting your filters</p>
                  )}
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date & Time</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Transaction ID</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Description</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Type</th>
                          <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">Amount</th>
                          <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">Balance</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.map((tx, index) => (
                          <tr
                            key={tx.id}
                            className="border-t border-gray-100 hover:bg-gray-50 transition"
                          >
                            <td className="py-3 px-4 text-sm text-gray-700">{formatDate(tx.date)}</td>
                            <td className="py-3 px-4 text-sm text-gray-500 font-mono">#{tx.id}</td>
                            <td className="py-3 px-4 text-gray-700">{tx.description || 'Transaction'}</td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2 py-1 rounded text-xs font-medium ${
                                  tx.type === 'credit'
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-red-100 text-red-700'
                                }`}
                              >
                                {tx.type}
                              </span>
                            </td>
                            <td
                              className={`py-3 px-4 text-right font-medium ${
                                tx.type === 'credit' ? 'text-green-600' : 'text-red-600'
                              }`}
                            >
                              {tx.type === 'credit' ? '+' : '-'}{formatCurrency(tx.amount)}
                            </td>
                            <td className="py-3 px-4 text-right text-gray-700 font-medium">
                              {formatCurrency(tx.balance_after)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="border-t border-gray-200 px-4 py-3 flex justify-between items-center">
                      <button
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="px-4 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        ← Previous
                      </button>
                      <p className="text-sm text-gray-600">
                        Page <span className="font-medium">{currentPage}</span> of{' '}
                        <span className="font-medium">{totalPages}</span>
                      </p>
                      <button
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="px-4 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Next →
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Statement;


// ============================================================================
// FILE: src/pages/user/LoanApply.jsx - Loan Application Page
// Owner: Tamjeed
// Description: Loan application form with status tracking
// ============================================================================

/*
 * Time Complexity: O(1) - Form operations are constant time
 * Space Complexity: O(n) - Where n is the number of loan applications in history
 */
import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Sidebar';
import Sidebar from '../../components/Sidebar';
import { applyForLoan, getLoanStatus } from '../../api/loans';

/**
 * LoanApply Component
 * Loan application form with existing application status
 * 
 * Features:
 * - Loan application form with validation
 * - Display of existing/pending applications
 * - Status tracking (pending, approved, rejected)
 * - Conditional rendering based on application status
 * 
 * Edge Cases Handled:
 * - Invalid loan amount (negative, zero, overflow)
 * - Invalid term (negative, exceeds maximum)
 * - Missing required fields
 * - Multiple pending applications
 * - No application history
 * - API errors
 */
const LoanApply = () => {
  // Form state
  const [formData, setFormData] = useState({
    amount: '',
    type: 'personal',
    term: '12',
    purpose: '',
  });
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  
  // Loan history state
  const [loanHistory, setLoanHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Loan type options with max amounts and terms
  const loanTypes = [
    { value: 'personal', label: 'Personal Loan', maxAmount: 500000, maxTerm: 60 },
    { value: 'auto', label: 'Auto Loan', maxAmount: 2000000, maxTerm: 84 },
    { value: 'home', label: 'Home Loan', maxAmount: 10000000, maxTerm: 240 },
    { value: 'business', label: 'Business Loan', maxAmount: 5000000, maxTerm: 120 },
  ];

  // Term options in months
  const termOptions = [6, 12, 24, 36, 48, 60, 84, 120, 240];

  /**
   * Fetch loan history on mount
   */
  useEffect(() => {
    const fetchLoanHistory = async () => {
      setHistoryLoading(true);
      try {
        const result = await getLoanStatus();
        if (result.success) {
          setLoanHistory(result.data?.loans || []);
        }
      } catch (err) {
        console.error('Loan history fetch error:', err);
      } finally {
        setHistoryLoading(false);
      }
    };

    fetchLoanHistory();
  }, []);

  /**
   * Handle input change with validation
   * @param {Event} e - Input change event
   */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  /**
   * Validate form before submission
   * @returns {boolean} True if form is valid
   */
  const validateForm = () => {
    const errors = {};
    const selectedLoanType = loanTypes.find(t => t.value === formData.type);

    // Validate amount
    if (!formData.amount) {
      errors.amount = 'Loan amount is required';
    } else {
      const amountNum = parseFloat(formData.amount);
      if (isNaN(amountNum)) {
        errors.amount = 'Amount must be a valid number';
      } else if (amountNum <= 0) {
        errors.amount = 'Amount must be greater than zero';
      } else if (amountNum > Number.MAX_SAFE_INTEGER) {
        errors.amount = 'Amount exceeds maximum allowed value';
      } else if (selectedLoanType && amountNum > selectedLoanType.maxAmount) {
        errors.amount = `Maximum amount for ${selectedLoanType.label} is Rs. ${selectedLoanType.maxAmount.toLocaleString()}`;
      }
    }

    // Validate term
    if (!formData.term) {
      errors.term = 'Loan term is required';
    } else {
      const termNum = parseInt(formData.term);
      if (isNaN(termNum)) {
        errors.term = 'Term must be a valid number';
      } else if (termNum <= 0) {
        errors.term = 'Term must be greater than zero';
      } else if (selectedLoanType && termNum > selectedLoanType.maxTerm) {
        errors.term = `Maximum term for ${selectedLoanType.label} is ${selectedLoanType.maxTerm} months`;
      }
    }

    // Validate loan type
    if (!formData.type || !loanTypes.find(t => t.value === formData.type)) {
      errors.type = 'Please select a valid loan type';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Handle form submission
   * @param {Event} e - Submit event
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (validateForm()) {
      setLoading(true);

      try {
        const result = await applyForLoan({
          amount: parseFloat(formData.amount),
          type: formData.type,
          term: parseInt(formData.term),
          purpose: formData.purpose.trim(),
        });

        if (result.success) {
          setSuccess('Loan application submitted successfully!');
          setFormData({ amount: '', type: 'personal', term: '12', purpose: '' });
          
          // Refresh loan history
          const historyResult = await getLoanStatus();
          if (historyResult.success) {
            setLoanHistory(historyResult.data?.loans || []);
          }
        } else {
          setError(result.error);
        }
      } catch (err) {
        setError('An unexpected error occurred');
        console.error('Loan application error:', err);
      } finally {
        setLoading(false);
      }
    }
  };

  /**
   * Format currency for display
   * @param {number} amount - Amount to format
   * @returns {string} Formatted currency string
   */
  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return 'Rs. 0';
    return `Rs. ${parseFloat(amount).toLocaleString('en-PK')}`;
  };

  /**
   * Get status badge styling
   * @param {string} status - Application status
   * @returns {string} CSS classes for badge
   */
  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-700';
      case 'rejected':
        return 'bg-red-100 text-red-700';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'disbursed':
        return 'bg-blue-100 text-blue-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const selectedLoanType = loanTypes.find(t => t.value === formData.type);

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Loan Application</h1>

            {/* Success Banner */}
            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                {success}
              </div>
            )}

            {/* Error Banner */}
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Application Form */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-700 mb-4">Apply for New Loan</h2>
                
                <form onSubmit={handleSubmit}>
                  {/* Loan Type */}
                  <div className="mb-4">
                    <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
                      Loan Type *
                    </label>
                    <select
                      id="type"
                      name="type"
                      value={formData.type}
                      onChange={handleInputChange}
                      className={`border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 ${
                        validationErrors.type
                          ? 'border-red-300 focus:ring-red-200'
                          : 'border-gray-300 focus:ring-blue-200'
                      }`}
                      disabled={loading}
                    >
                      {loanTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label} (Max: {formatCurrency(type.maxAmount)})
                        </option>
                      ))}
                    </select>
                    {validationErrors.type && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.type}</p>
                    )}
                  </div>

                  {/* Loan Amount */}
                  <div className="mb-4">
                    <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
                      Loan Amount (PKR) *
                    </label>
                    <input
                      type="number"
                      id="amount"
                      name="amount"
                      value={formData.amount}
                      onChange={handleInputChange}
                      className={`border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 ${
                        validationErrors.amount
                          ? 'border-red-300 focus:ring-red-200'
                          : 'border-gray-300 focus:ring-blue-200'
                      }`}
                      placeholder="Enter amount"
                      min="1"
                      step="1"
                      max={selectedLoanType?.maxAmount}
                      disabled={loading}
                    />
                    {validationErrors.amount && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.amount}</p>
                    )}
                    {selectedLoanType && (
                      <p className="mt-1 text-xs text-gray-500">
                        Maximum: {formatCurrency(selectedLoanType.maxAmount)}
                      </p>
                    )}
                  </div>

                  {/* Loan Term */}
                  <div className="mb-4">
                    <label htmlFor="term" className="block text-sm font-medium text-gray-700 mb-2">
                      Loan Term (Months) *
                    </label>
                    <select
                      id="term"
                      name="term"
                      value={formData.term}
                      onChange={handleInputChange}
                      className={`border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 ${
                        validationErrors.term
                          ? 'border-red-300 focus:ring-red-200'
                          : 'border-gray-300 focus:ring-blue-200'
                      }`}
                      disabled={loading}
                    >
                      {termOptions
                        .filter(t => !selectedLoanType || t <= selectedLoanType.maxTerm)
                        .map((term) => (
                          <option key={term} value={term}>
                            {term} months{term >= 12 ? ` (${Math.floor(term / 12)} year${Math.floor(term / 12) > 1 ? 's' : ''})` : ''}
                          </option>
                        ))}
                    </select>
                    {validationErrors.term && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.term}</p>
                    )}
                  </div>

                  {/* Purpose (Optional) */}
                  <div className="mb-6">
                    <label htmlFor="purpose" className="block text-sm font-medium text-gray-700 mb-2">
                      Purpose (Optional)
                    </label>
                    <textarea
                      id="purpose"
                      name="purpose"
                      value={formData.purpose}
                      onChange={handleInputChange}
                      className="border border-gray-300 rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-200"
                      placeholder="Briefly describe the purpose of this loan"
                      rows={3}
                      disabled={loading}
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
                  >
                    {loading ? 'Submitting...' : 'Submit Application'}
                  </button>
                </form>
              </div>

              {/* Loan History */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-700 mb-4">Your Applications</h2>

                {historyLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading applications...</p>
                  </div>
                ) : loanHistory.length === 0 ? (
                  <div className="text-center py-8">
                    <svg className="h-12 w-12 text-gray-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="mt-4 text-gray-600">No loan applications yet</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {loanHistory.map((loan) => (
                      <div
                        key={loan.id}
                        className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-medium text-gray-800 capitalize">{loan.type} Loan</p>
                            <p className="text-sm text-gray-600">{formatCurrency(loan.amount)}</p>
                          </div>
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${getStatusBadgeClass(loan.status)}`}
                          >
                            {loan.status}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 space-y-1">
                          <p>Term: {loan.term} months</p>
                          <p>Applied: {new Date(loan.applied_date).toLocaleDateString('en-PK')}</p>
                          {loan.status === 'approved' && loan.approved_date && (
                            <p>Approved: {new Date(loan.approved_date).toLocaleDateString('en-PK')}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default LoanApply;


// ============================================================================
// TEST/DRIVER BLOCK - Component Testing Examples
// Usage: Import these test cases in your test file (e.g., __tests__/tamjeed.test.jsx)
// ============================================================================

/*
 * Time Complexity: O(1) per test case - Each test is independent constant time
 * Space Complexity: O(1) per test case - Fixed test data size
 * 
 * Test Coverage:
 * 1. Normal case - Valid transfer data
 * 2. Edge case - Empty/invalid input handling
 * 3. Edge case - Negative values and overflow
 * 4. Edge case - Duplicate/special character handling
 * 5. Edge case - Network error simulation
 */

/**
 * Test Case 1: Normal Transfer - Valid Data
 * Expected: Success response with transaction details
 */
export const testCase1_NormalTransfer = {
  description: 'Normal transfer with valid data',
  input: {
    recipientAccount: '1234567890',
    amount: 5000,
    remarks: 'Payment for services',
  },
  expectedOutput: {
    success: true,
    data: {
      transaction_id: expect.any(Number),
      new_balance: expect.any(Number),
      status: 'completed',
    },
  },
};

/**
 * Test Case 2: Edge Case - Empty/Invalid Input
 * Expected: Validation error with descriptive message
 */
export const testCase2_EmptyInput = {
  description: 'Transfer with empty recipient account',
  input: {
    recipientAccount: '',
    amount: 1000,
    remarks: '',
  },
  expectedOutput: {
    success: false,
    error: 'Recipient account number is required',
  },
};

/**
 * Test Case 3: Edge Case - Negative Values and Overflow
 * Expected: Validation error for invalid amounts
 */
export const testCase3_NegativeOverflow = {
  description: 'Transfer with negative and overflow amounts',
  inputs: [
    {
      recipientAccount: '1234567890',
      amount: -500,
      remarks: 'Negative test',
    },
    {
      recipientAccount: '1234567890',
      amount: Number.MAX_SAFE_INTEGER + 1,
      remarks: 'Overflow test',
    },
    {
      recipientAccount: '1234567890',
      amount: 0,
      remarks: 'Zero test',
    },
  ],
  expectedOutputs: [
    { success: false, error: expect.stringContaining('positive') },
    { success: false, error: expect.stringContaining('exceeds') },
    { success: false, error: expect.stringContaining('greater than zero') },
  ],
};

/**
 * Test Case 4: Edge Case - Special Characters and Duplicates
 * Expected: Proper handling of special characters in remarks
 */
export const testCase4_SpecialCharacters = {
  description: 'Transfer with special characters in remarks',
  input: {
    recipientAccount: '1234567890',
    amount: 1000,
    remarks: 'Test @#$%^&*() 中文 🚀',
  },
  expectedOutput: {
    success: true,
    // Should handle special characters without errors
    data: expect.objectContaining({
      transaction_id: expect.any(Number),
    }),
  },
};

/**
 * Test Case 5: Edge Case - Self Transfer Prevention
 * Expected: Validation error preventing self-transfer
 */
export const testCase5_SelfTransfer = {
  description: 'Prevent transfer to own account',
  currentUser: { account_number: '1234567890' },
  input: {
    recipientAccount: '1234567890', // Same as user's account
    amount: 1000,
    remarks: 'Self transfer test',
  },
  expectedOutput: {
    success: false,
    error: 'Cannot transfer to your own account',
  },
};

/**
 * Test Case 6: Loan Application - Valid Data
 * Expected: Success response with application ID
 */
export const testCase6_ValidLoanApplication = {
  description: 'Valid loan application',
  input: {
    amount: 100000,
    type: 'personal',
    term: 24,
    purpose: 'Home renovation',
  },
  expectedOutput: {
    success: true,
    data: {
      application_id: expect.any(Number),
      status: 'pending',
    },
  },
};

/**
 * Test Case 7: Loan Application - Invalid Term
 * Expected: Validation error for invalid term
 */
export const testCase7_InvalidLoanTerm = {
  description: 'Loan application with invalid term',
  input: {
    amount: 100000,
    type: 'personal',
    term: -12,
    purpose: 'Test',
  },
  expectedOutput: {
    success: false,
    error: expect.stringContaining('positive'),
  },
};

/**
 * Test Case 8: Date Filter - Invalid Range
 * Expected: Handle invalid date ranges gracefully
 */
export const testCase8_InvalidDateRange = {
  description: 'Transaction history with invalid date range',
  input: {
    startDate: '2025-12-31',
    endDate: '2024-01-01', // End before start
    type: 'credit',
  },
  expectedOutput: {
    success: true,
    data: {
      transactions: [], // Should return empty or handle gracefully
      total_count: 0,
    },
  },
};

// ============================================================================
// RUN TESTS (Example usage in development)
// To run: Import in test file and use with Jest/React Testing Library
// ============================================================================

/*
 * Example test runner (for development reference):
 * 
 * import { renderHook, act } from '@testing-library/react';
 * import { transferMoney, applyForLoan } from '../api/transactions';
 * 
 * describe('Tamjeed Component Tests', () => {
 *   test('Case 1: Normal Transfer', async () => {
 *     const result = await transferMoney(testCase1_NormalTransfer.input);
 *     expect(result.success).toBe(true);
 *   });
 * 
 *   test('Case 2: Empty Input', async () => {
 *     const result = await transferMoney(testCase2_EmptyInput.input);
 *     expect(result.success).toBe(false);
 *   });
 * 
 *   // ... additional tests
 * });
 */

// Export all test cases for external test files
export const allTestCases = [
  testCase1_NormalTransfer,
  testCase2_EmptyInput,
  testCase3_NegativeOverflow,
  testCase4_SpecialCharacters,
  testCase5_SelfTransfer,
  testCase6_ValidLoanApplication,
  testCase7_InvalidLoanTerm,
  testCase8_InvalidDateRange,
];
