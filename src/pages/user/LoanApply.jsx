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
import Navbar from '../../components/Navbar';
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
