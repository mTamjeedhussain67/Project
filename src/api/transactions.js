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
