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
 const login = async (username, password) => {
  // 🔧 TEMPORARY MOCK FOR TESTING - Remove before production!
  const mockUser = { 
    username: 'tamjeed_test', 
    role: 'user', 
    account_number: '1234567890' 
  };
  
  setUser(mockUser);
  localStorage.setItem('user', JSON.stringify(mockUser));
  localStorage.setItem('token', 'mock_token_123');
  
  return { success: true };
  
  // ❌ Original code ko comment kar diya:
  /*
  try {
    const response = await API.post('/auth/login/', { username, password });
    const user = response.data.user;
    setUser(user);
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', response.data.token);
    return { success: true };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.message || 'Login failed' 
    };
  }
  */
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
