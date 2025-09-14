import apiClient from './apiClient.js';
import { API_CONFIG } from '../../config/api.config.js';

/**
 * Statistics API Service
 * Handles all statistics-related API calls for NestJS backend
 */
export const statsApi = {
  /**
   * Get user statistics
   * @returns {Promise<Object>} - User statistics data
   */
  async getUserStats() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.STATS.USER_STATS);
      
      return {
        success: true,
        data: response.data.result || response.data,
        message: 'User statistics retrieved successfully'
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
   * Get dashboard statistics
   * @returns {Promise<Object>} - Dashboard statistics data
   */
  async getDashboardStats() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.STATS.DASHBOARD);
      
      return {
        success: true,
        data: response.data.result || response.data,
        message: 'Dashboard statistics retrieved successfully'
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
   * Get system statistics
   * @returns {Promise<Object>} - System statistics data
   */
  async getSystemStats() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.STATS.SYSTEM);
      
      return {
        success: true,
        data: response.data.result || response.data,
        message: 'System statistics retrieved successfully'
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

export default statsApi;
