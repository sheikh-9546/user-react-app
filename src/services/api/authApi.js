import apiClient from './apiClient.js';
import { API_CONFIG } from '../../config/api.config.js';

/**
 * Authentication API Service
 * Handles all authentication-related API calls for NestJS backend
 */
export const authApi = {
  /**
   * Login user
   * @param {Object} credentials - { email, password }
   * @returns {Promise<Object>} - { user, accessToken, refreshToken }
   */
  async login(credentials) {
    try {
      console.log('Auth API - Login attempt with credentials:', credentials);
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.LOGIN, credentials);
      console.log('Auth API - Login response:', response);
      
      // Store tokens - access token is in response.data.result.accessToken
      if (response.data.result && response.data.result.accessToken) {
        console.log('Auth API - Storing access token');
        apiClient.setToken(response.data.result.accessToken);
      } else {
        console.log('Auth API - No access token in response');
      }
      
      return {
        success: true,
        data: response.data,
        message: 'Login successful'
      };
    } catch (error) {
      console.error('Auth API - Login error:', error);
      return {
        success: false,
        message: apiClient.handleError(error).message,
        error: apiClient.handleError(error)
      };
    }
  },

  /**
   * Register new user
   * @param {Object} userData - { email, password, firstName, lastName }
   * @returns {Promise<Object>} - { user, accessToken, refreshToken }
   */
  async register(userData) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.REGISTER, userData);
      
      // Store tokens - access token is in response.data.result.accessToken
      if (response.data.result && response.data.result.accessToken) {
        apiClient.setToken(response.data.result.accessToken);
      }
      
      return {
        success: true,
        data: response.data,
        message: 'Registration successful'
      };
    } catch (error) {
      return {
        success: false,
        message: apiClient.handleError(error).message,
        error: apiClient.handleError(error)
      };
    }
  },

  /**
   * Refresh access token
   * @returns {Promise<Object>} - { accessToken }
   */
  async refreshToken() {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.REFRESH_TOKEN);
      
      // Update stored token - access token is in response.data.result.accessToken
      if (response.data.result && response.data.result.accessToken) {
        apiClient.setToken(response.data.result.accessToken);
      }
      
      return {
        success: true,
        data: response.data,
        message: 'Token refreshed successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: apiClient.handleError(error).message,
        error: apiClient.handleError(error)
      };
    }
  },

  /**
   * Logout user
   * @returns {Promise<Object>}
   */
  async logout() {
    try {
      await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.LOGOUT);
      
      // Remove stored token
      apiClient.removeToken();
      
      return {
        success: true,
        message: 'Logout successful'
      };
    } catch (error) {
      // Even if API call fails, remove local token
      apiClient.removeToken();
      return {
        success: true,
        message: 'Logout successful'
      };
    }
  },

  /**
   * Request password reset
   * @param {string} email - User email
   * @returns {Promise<Object>}
   */
  async forgotPassword(email) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
      
      return {
        success: true,
        data: response.data,
        message: 'Password reset email sent'
      };
    } catch (error) {
      return {
        success: false,
        message: apiClient.handleError(error).message,
        error: apiClient.handleError(error)
      };
    }
  },

  /**
   * Reset password with token
   * @param {Object} resetData - { token, password }
   * @returns {Promise<Object>}
   */
  async resetPassword(resetData) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.RESET_PASSWORD, resetData);
      
      return {
        success: true,
        data: response.data,
        message: 'Password reset successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: apiClient.handleError(error).message,
        error: apiClient.handleError(error)
      };
    }
  },

  /**
   * Verify email address
   * @param {string} token - Verification token
   * @returns {Promise<Object>}
   */
  async verifyEmail(token) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.VERIFY_EMAIL, { token });
      
      return {
        success: true,
        data: response.data,
        message: 'Email verified successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: apiClient.handleError(error).message,
        error: apiClient.handleError(error)
      };
    }
  },

  /**
   * Get current user from token
   * @returns {Promise<Object>}
   */
  async getCurrentUser() {
    try {
      const response = await apiClient.get('/users/profile');
      
      return {
        success: true,
        data: response.data,
        message: 'User data retrieved'
      };
    } catch (error) {
      return {
        success: false,
        message: apiClient.handleError(error).message,
        error: apiClient.handleError(error)
      };
    }
  },

  /**
   * Login with Google
   * @param {Object} googleData - Google authentication data
   * @returns {Promise<Object>} - { user, accessToken, refreshToken }
   */
  async googleLogin(googleData) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.GOOGLE_LOGIN, googleData);
      
      // Store tokens
      if (response.data.accessToken) {
        apiClient.setToken(response.data.accessToken);
      }
      
      return {
        success: true,
        data: response.data,
        message: 'Google login successful'
      };
    } catch (error) {
      return {
        success: false,
        message: apiClient.handleError(error).message,
        error: apiClient.handleError(error)
      };
    }
  },

  /**
   * Login with Facebook
   * @param {Object} facebookData - Facebook authentication data
   * @returns {Promise<Object>} - { user, accessToken, refreshToken }
   */
  async facebookLogin(facebookData) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.FACEBOOK_LOGIN, facebookData);
      
      // Store tokens
      if (response.data.accessToken) {
        apiClient.setToken(response.data.accessToken);
      }
      
      return {
        success: true,
        data: response.data,
        message: 'Facebook login successful'
      };
    } catch (error) {
      return {
        success: false,
        message: apiClient.handleError(error).message,
        error: apiClient.handleError(error)
      };
    }
  },

  /**
   * Logout from all devices
   * @returns {Promise<Object>}
   */
  async logoutAll() {
    try {
      await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.LOGOUT_ALL);
      
      // Clear all tokens
      apiClient.removeToken();
      
      return {
        success: true,
        message: 'Logged out from all devices successfully'
      };
    } catch (error) {
      // Clear tokens even if API call fails
      apiClient.removeToken();
      
      return {
        success: false,
        message: apiClient.handleError(error).message,
        error: apiClient.handleError(error)
      };
    }
  }
};
