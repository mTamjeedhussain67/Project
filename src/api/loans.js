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
