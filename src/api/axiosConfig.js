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
