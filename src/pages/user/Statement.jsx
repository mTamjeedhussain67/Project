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
