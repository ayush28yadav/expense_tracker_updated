import axios from 'axios';
import { generateIdempotencyKey, cacheRequest, getCachedRequest } from '../utils/idempotency';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

/**
 * API Service - Handles all backend communication
 * Features:
 * - Automatic token management
 * - Request retry with idempotency
 * - Error handling
 * - Request/response logging
 */

class APIService {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE,
      timeout: 10000,
      withCredentials: true,
    });

    // Request interceptor to add metadata if needed (removed manual token)
    this.api.interceptors.request.use(
      (config) => config,
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token expired - clear auth
          localStorage.removeItem('userId');
          window.location.href = '/';
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * Authentication
   */
  async register(username, password) {
    try {
      const response = await this.api.post('/auth/register', {
        username,
        password,
      });
      if (response.data.userId) {
        localStorage.setItem('userId', response.data.userId);
      }
      return response.data;
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async login(username, password) {
    try {
      const response = await this.api.post('/auth/login', {
        username,
        password,
      });
      // Storage of userId is still fine for UI, but token is in cookie
      if (response.data.userId) {
        localStorage.setItem('userId', response.data.userId);
      }
      return response.data;
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async logout() {
    try {
      await this.api.post('/auth/logout');
      localStorage.removeItem('userId');
      window.location.href = '/';
    } catch (error) {
      console.error('Logout failed:', error);
    }
  }

  /**
   * Expenses - CRUD Operations
   */
  async createExpense(expenseData) {
    try {
      const idempotencyKey = generateIdempotencyKey();

      // Check cache first (for offline-first scenarios)
      const cached = getCachedRequest(idempotencyKey);
      if (cached) {
        return cached.data;
      }

      const response = await this.api.post('/expenses', expenseData, {
        headers: {
          'x-idempotency-key': idempotencyKey,
        },
      });

      cacheRequest(idempotencyKey, response.data);
      return response.data;
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async getExpenses(params = {}) {
    try {
      const queryParams = new URLSearchParams();
      if (params.category) queryParams.append('category', params.category);
      if (params.sort) queryParams.append('sort', params.sort);

      const response = await this.api.get('/expenses', {
        params: Object.fromEntries(queryParams),
      });
      return response.data;
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async getSummary() {
    try {
      const response = await this.api.get('/expenses/summary/by-category');
      return response.data;
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async deleteExpense(id) {
    try {
      const response = await this.api.delete(`/expenses/${id}`);
      return response.data;
    } catch (error) {
      throw this._handleError(error);
    }
  }

  /**
   * Error handling
   */
  _handleError(error) {
    if (error.response) {
      // API returned an error response
      return {
        message: error.response.data?.error || 'An error occurred',
        status: error.response.status,
        data: error.response.data,
      };
    } else if (error.request) {
      // Request made but no response received
      return {
        message: 'Network error - please check your connection',
        status: 0,
      };
    } else {
      // Something else happened
      return {
        message: error.message || 'Unknown error occurred',
        status: -1,
      };
    }
  }

  /**
   * Health check
   */
  async healthCheck() {
    try {
      const response = await this.api.get('/health');
      return response.status === 200;
    } catch {
      return false;
    }
  }
}

// Export singleton instance
export default new APIService();
