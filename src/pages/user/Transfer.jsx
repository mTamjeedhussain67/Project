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
