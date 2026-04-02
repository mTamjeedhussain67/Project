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
import { getBalance } from '../../api/accounts';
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
