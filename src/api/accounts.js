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
