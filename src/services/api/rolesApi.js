import apiClient from './apiClient.js';
import { API_CONFIG } from '../../config/api.config.js';

/**
 * Roles API Service
 * Handles all role-related API calls for NestJS backend
 */
export const rolesApi = {
  /**
   * Get all roles
   * @returns {Promise<Object>} - Roles list
   */
  async getRoles() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ROLES.LIST);
      
      return {
        success: true,
        data: response.data,
        message: 'Roles retrieved successfully'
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
   * Create a new role (Admin only)
   * @param {Object} roleData - Role data to create
   * @returns {Promise<Object>} - Created role data
   */
  async createRole(roleData) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.ROLES.CREATE, roleData);
      
      return {
        success: true,
        data: response.data,
        message: 'Role created successfully'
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
   * Delete a role (Admin only)
   * @param {string|number} roleId - Role ID
   * @returns {Promise<Object>}
   */
  async deleteRole(roleId) {
    try {
      await apiClient.delete(API_CONFIG.ENDPOINTS.ROLES.DELETE(roleId));
      
      return {
        success: true,
        message: 'Role deleted successfully'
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








