import apiClient from './apiClient.js';
import { API_CONFIG } from '../../config/api.config.js';

/**
 * User API Service
 * Handles all user-related API calls for NestJS backend
 */
export const userApi = {
  /**
   * Get user profile (using current user's ID)
   * @param {string|number} userId - User ID (optional, defaults to current user)
   * @returns {Promise<Object>} - User profile data
   */
  async getProfile(userId = null) {
    try {
      // Use the profile endpoint for current user, or specific user ID endpoint
      const endpoint = userId ? API_CONFIG.ENDPOINTS.USERS.BY_ID(userId) : API_CONFIG.ENDPOINTS.USERS.PROFILE;
      const response = await apiClient.get(endpoint);
      
      return {
        success: true,
        data: response.data.result || response.data,
        message: 'Profile retrieved successfully'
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
   * Update user profile (current user)
   * @param {Object} profileData - Profile data to update
   * @returns {Promise<Object>} - Updated profile data
   */
  async updateProfile(profileData) {
    try {
      const response = await apiClient.patch(API_CONFIG.ENDPOINTS.USERS.PROFILE, profileData);
      
      return {
        success: true,
        data: response.data.result || response.data,
        message: 'Profile updated successfully'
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
   * Update specific user by ID (admin function)
   * @param {string|number} userId - User ID
   * @param {Object} userData - User data to update
   * @returns {Promise<Object>} - Updated user data
   */
  async updateUser(userId, userData) {
    try {
      const response = await apiClient.patch(API_CONFIG.ENDPOINTS.USERS.UPDATE(userId), userData);
      
      return {
        success: true,
        data: response.data.result || response.data,
        message: 'User updated successfully'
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
   * Change user password
   * @param {Object} passwordData - { currentPassword, newPassword }
   * @returns {Promise<Object>}
   */
  async changePassword(passwordData) {
    try {
      const response = await apiClient.patch(API_CONFIG.ENDPOINTS.USERS.CHANGE_PASSWORD, passwordData);
      
      return {
        success: true,
        data: response.data.result || response.data,
        message: 'Password changed successfully'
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
   * Upload user profile image
   * @param {File} file - Profile image file
   * @returns {Promise<Object>} - Updated user data with profile image URL
   */
  async uploadProfileImage(file) {
    try {
      const response = await apiClient.upload(API_CONFIG.ENDPOINTS.USERS.UPLOAD_PROFILE_IMAGE, file);
      
      return {
        success: true,
        data: response.data,
        message: 'Profile image uploaded successfully'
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
   * Create a new user (Admin only)
   * @param {Object} userData - User data to create
   * @returns {Promise<Object>} - Created user data
   */
  async createUser(userData) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.USERS.CREATE, userData);
      
      return {
        success: true,
        data: response.data,
        message: 'User created successfully'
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
   * Update user status (Admin only)
   * @param {string|number} userId - User ID
   * @param {Object} statusData - { status: 'active' | 'inactive' | 'suspended' }
   * @returns {Promise<Object>} - Updated user data
   */
  async updateUserStatus(userId, statusData) {
    try {
      const response = await apiClient.patch(API_CONFIG.ENDPOINTS.USERS.UPDATE_STATUS(userId), statusData);
      
      return {
        success: true,
        data: response.data,
        message: 'User status updated successfully'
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
   * Get all users (Admin only)
   * @param {Object} options - Query options { page, limit, search, role, status }
   * @returns {Promise<Object>} - Users list with pagination
   */
  async getUsers(options = {}) {
    try {
      const params = new URLSearchParams();
      
      Object.keys(options).forEach(key => {
        if (options[key] !== undefined && options[key] !== null && options[key] !== '') {
          params.append(key, options[key]);
        }
      });

      const url = `${API_CONFIG.ENDPOINTS.USERS.LIST}?${params.toString()}`;
      const response = await apiClient.get(url);
      
      return {
        success: true,
        data: response.data,
        message: 'Users retrieved successfully'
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
   * Get user by ID (Admin only)
   * @param {string|number} userId - User ID
   * @returns {Promise<Object>} - User data
   */
  async getUserById(userId) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.USERS.BY_ID(userId));
      
      return {
        success: true,
        data: response.data,
        message: 'User retrieved successfully'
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
   * Update user by ID (Admin only)
   * @param {string|number} userId - User ID
   * @param {Object} userData - User data to update
   * @returns {Promise<Object>} - Updated user data
   */
  async updateUser(userId, userData) {
    try {
      const response = await apiClient.patch(API_CONFIG.ENDPOINTS.USERS.UPDATE(userId), userData);
      
      return {
        success: true,
        data: response.data,
        message: 'User updated successfully'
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
   * Delete user by ID (Admin only)
   * @param {string|number} userId - User ID
   * @returns {Promise<Object>}
   */
  async deleteUser(userId) {
    try {
      await apiClient.delete(API_CONFIG.ENDPOINTS.USERS.DELETE(userId));
      
      return {
        success: true,
        message: 'User deleted successfully'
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
   * Get user statistics (Admin only)
   * @returns {Promise<Object>} - User statistics
   */
  async getUserStats() {
    try {
      const response = await apiClient.get(`${API_CONFIG.ENDPOINTS.USERS.LIST}/stats`);
      
      return {
        success: true,
        data: response.data,
        message: 'User statistics retrieved successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: apiClient.handleError(error).message,
        error: apiClient.handleError(error)
      };
    }
  }
};
