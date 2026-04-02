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
