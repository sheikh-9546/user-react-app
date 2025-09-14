import { User, ApiResponse, UserRole, UserStatus } from '../types/user.types.js';

/**
 * UserService - Handles all user-related operations
 * Follows Single Responsibility Principle - only handles user data operations
 */
export class UserService {
  constructor(apiClient) {
    this.apiClient = apiClient;
    this.baseUrl = '/api/users';
  }

  /**
   * Get all users with pagination and filtering
   * @param {Object} options - Query options
   * @returns {Promise<ApiResponse>}
   */
  async getUsers(options = {}) {
    try {
      const params = new URLSearchParams();
      
      if (options.page) params.append('page', options.page);
      if (options.limit) params.append('limit', options.limit);
      if (options.search) params.append('search', options.search);
      if (options.role) params.append('role', options.role);
      if (options.status) params.append('status', options.status);
      if (options.sortBy) params.append('sortBy', options.sortBy);
      if (options.sortOrder) params.append('sortOrder', options.sortOrder);

      const response = await this.apiClient.get(`${this.baseUrl}?${params.toString()}`);
      
      // Transform response data to User objects
      const users = response.data.users.map(userData => new User(userData));
      
      return ApiResponse.success({
        users,
        pagination: response.data.pagination,
        total: response.data.total
      }, 'Users retrieved successfully');
    } catch (error) {
      return ApiResponse.error('Failed to retrieve users', [error.message]);
    }
  }

  /**
   * Get user by ID
   * @param {string|number} userId - User ID
   * @returns {Promise<ApiResponse>}
   */
  async getUserById(userId) {
    try {
      const response = await this.apiClient.get(`${this.baseUrl}/${userId}`);
      const user = new User(response.data);
      
      return ApiResponse.success(user, 'User retrieved successfully');
    } catch (error) {
      return ApiResponse.error('Failed to retrieve user', [error.message]);
    }
  }

  /**
   * Create a new user
   * @param {Object} userData - User data
   * @returns {Promise<ApiResponse>}
   */
  async createUser(userData) {
    try {
      const response = await this.apiClient.post(this.baseUrl, userData);
      const user = new User(response.data);
      
      return ApiResponse.success(user, 'User created successfully');
    } catch (error) {
      return ApiResponse.error('Failed to create user', [error.message]);
    }
  }

  /**
   * Update user by ID
   * @param {string|number} userId - User ID
   * @param {Object} userData - Updated user data
   * @returns {Promise<ApiResponse>}
   */
  async updateUser(userId, userData) {
    try {
      const response = await this.apiClient.put(`${this.baseUrl}/${userId}`, userData);
      const user = new User(response.data);
      
      return ApiResponse.success(user, 'User updated successfully');
    } catch (error) {
      return ApiResponse.error('Failed to update user', [error.message]);
    }
  }

  /**
   * Delete user by ID
   * @param {string|number} userId - User ID
   * @returns {Promise<ApiResponse>}
   */
  async deleteUser(userId) {
    try {
      await this.apiClient.delete(`${this.baseUrl}/${userId}`);
      
      return ApiResponse.success(null, 'User deleted successfully');
    } catch (error) {
      return ApiResponse.error('Failed to delete user', [error.message]);
    }
  }

  /**
   * Update user status
   * @param {string|number} userId - User ID
   * @param {string} status - New status
   * @returns {Promise<ApiResponse>}
   */
  async updateUserStatus(userId, status) {
    try {
      const response = await this.apiClient.patch(`${this.baseUrl}/${userId}/status`, { status });
      const user = new User(response.data);
      
      return ApiResponse.success(user, 'User status updated successfully');
    } catch (error) {
      return ApiResponse.error('Failed to update user status', [error.message]);
    }
  }

  /**
   * Get user statistics
   * @returns {Promise<ApiResponse>}
   */
  async getUserStats() {
    try {
      const response = await this.apiClient.get(`${this.baseUrl}/stats`);
      
      return ApiResponse.success(response.data, 'User statistics retrieved successfully');
    } catch (error) {
      return ApiResponse.error('Failed to retrieve user statistics', [error.message]);
    }
  }
}
