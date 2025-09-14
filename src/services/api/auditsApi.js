import apiClient from './apiClient.js';
import { API_CONFIG } from '../../config/api.config.js';

/**
 * Audits API Service
 * Handles all audit-related API calls for NestJS backend
 */
export const auditsApi = {
  /**
   * Get audit logs list
   * @param {Object} options - Query options { page, limit, search, startDate, endDate }
   * @returns {Promise<Object>} - Audit logs list with pagination
   */
  async getAuditLogs(options = {}) {
    try {
      const params = new URLSearchParams();
      
      Object.keys(options).forEach(key => {
        if (options[key] !== undefined && options[key] !== null && options[key] !== '') {
          params.append(key, options[key]);
        }
      });

      const url = `${API_CONFIG.ENDPOINTS.AUDITS.LIST}?${params.toString()}`;
      const response = await apiClient.get(url);
      
      return {
        success: true,
        data: response.data,
        message: 'Audit logs retrieved successfully'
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
   * Get specific audit log by audit ID
   * @param {string|number} auditId - Audit ID
   * @returns {Promise<Object>} - Audit log details
   */
  async getAuditDetails(auditId) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.AUDITS.DETAILS(auditId));
      
      return {
        success: true,
        data: response.data,
        message: 'Audit details retrieved successfully'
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
   * Get audit logs by model ID
   * @param {string|number} modelId - Model ID
   * @param {Object} options - Query options { page, limit }
   * @returns {Promise<Object>} - Audit logs for specific model
   */
  async getAuditsByModelId(modelId, options = {}) {
    try {
      const params = new URLSearchParams();
      
      Object.keys(options).forEach(key => {
        if (options[key] !== undefined && options[key] !== null && options[key] !== '') {
          params.append(key, options[key]);
        }
      });

      const url = `${API_CONFIG.ENDPOINTS.AUDITS.BY_MODEL_ID(modelId)}?${params.toString()}`;
      const response = await apiClient.get(url);
      
      return {
        success: true,
        data: response.data,
        message: 'Model audit logs retrieved successfully'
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
   * Get audit logs by user ID
   * @param {string|number} userId - User ID
   * @param {Object} options - Query options { page, limit, startDate, endDate }
   * @returns {Promise<Object>} - Audit logs for specific user
   */
  async getAuditsByUser(userId, options = {}) {
    try {
      const params = new URLSearchParams();
      
      Object.keys(options).forEach(key => {
        if (options[key] !== undefined && options[key] !== null && options[key] !== '') {
          params.append(key, options[key]);
        }
      });

      const url = `${API_CONFIG.ENDPOINTS.AUDITS.BY_USER(userId)}?${params.toString()}`;
      const response = await apiClient.get(url);
      
      return {
        success: true,
        data: response.data,
        message: 'User audit logs retrieved successfully'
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
   * Get audit logs by model type
   * @param {string} model - Model type (e.g., 'User', 'Role', 'Product')
   * @param {Object} options - Query options { page, limit, startDate, endDate }
   * @returns {Promise<Object>} - Audit logs for specific model type
   */
  async getAuditsByModel(model, options = {}) {
    try {
      const params = new URLSearchParams();
      
      Object.keys(options).forEach(key => {
        if (options[key] !== undefined && options[key] !== null && options[key] !== '') {
          params.append(key, options[key]);
        }
      });

      const url = `${API_CONFIG.ENDPOINTS.AUDITS.BY_MODEL(model)}?${params.toString()}`;
      const response = await apiClient.get(url);
      
      return {
        success: true,
        data: response.data,
        message: 'Model type audit logs retrieved successfully'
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
