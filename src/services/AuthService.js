import { LoginRequest, RegisterRequest, AuthResponse, ApiResponse, User } from '../types/user.types.js';

/**
 * AuthService - Handles all authentication-related operations
 * Follows Single Responsibility Principle - only handles authentication logic
 */
export class AuthService {
  constructor(apiClient, storage) {
    this.apiClient = apiClient;
    this.storage = storage;
    this.authUrl = '/api/auth';
    this.tokenKey = 'auth_token';
    this.userKey = 'current_user';
  }

  /**
   * Login user with email and password
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<ApiResponse>}
   */
  async login(email, password) {
    try {
      const loginRequest = new LoginRequest(email, password);
      const response = await this.apiClient.post(`${this.authUrl}/login`, loginRequest);
      
      const user = new User(response.data.user);
      const authResponse = new AuthResponse(user, response.data.token);
      
      // Store authentication data
      this.storage.setItem(this.tokenKey, authResponse.token);
      this.storage.setItem(this.userKey, JSON.stringify(user.toJSON()));
      
      return ApiResponse.success(authResponse, 'Login successful');
    } catch (error) {
      return ApiResponse.error('Login failed', [error.message]);
    }
  }

  /**
   * Register new user
   * @param {string} email - User email
   * @param {string} password - User password
   * @param {string} firstName - User first name
   * @param {string} lastName - User last name
   * @returns {Promise<ApiResponse>}
   */
  async register(email, password, firstName, lastName) {
    try {
      const registerRequest = new RegisterRequest(email, password, firstName, lastName);
      const response = await this.apiClient.post(`${this.authUrl}/register`, registerRequest);
      
      const user = new User(response.data.user);
      const authResponse = new AuthResponse(user, response.data.token);
      
      // Store authentication data
      this.storage.setItem(this.tokenKey, authResponse.token);
      this.storage.setItem(this.userKey, JSON.stringify(user.toJSON()));
      
      return ApiResponse.success(authResponse, 'Registration successful');
    } catch (error) {
      return ApiResponse.error('Registration failed', [error.message]);
    }
  }

  /**
   * Logout current user
   * @returns {Promise<ApiResponse>}
   */
  async logout() {
    try {
      const token = this.getToken();
      if (token) {
        await this.apiClient.post(`${this.authUrl}/logout`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      
      // Clear stored authentication data
      this.storage.removeItem(this.tokenKey);
      this.storage.removeItem(this.userKey);
      
      return ApiResponse.success(null, 'Logout successful');
    } catch (error) {
      // Even if API call fails, clear local storage
      this.storage.removeItem(this.tokenKey);
      this.storage.removeItem(this.userKey);
      return ApiResponse.success(null, 'Logout successful');
    }
  }

  /**
   * Get current user from storage
   * @returns {User|null}
   */
  getCurrentUser() {
    try {
      const userData = this.storage.getItem(this.userKey);
      return userData ? new User(JSON.parse(userData)) : null;
    } catch (error) {
      console.error('Error parsing user data:', error);
      return null;
    }
  }

  /**
   * Get stored authentication token
   * @returns {string|null}
   */
  getToken() {
    return this.storage.getItem(this.tokenKey);
  }

  /**
   * Check if user is authenticated
   * @returns {boolean}
   */
  isAuthenticated() {
    const token = this.getToken();
    const user = this.getCurrentUser();
    return !!(token && user);
  }

  /**
   * Refresh authentication token
   * @returns {Promise<ApiResponse>}
   */
  async refreshToken() {
    try {
      const token = this.getToken();
      if (!token) {
        return ApiResponse.error('No token to refresh');
      }

      const response = await this.apiClient.post(`${this.authUrl}/refresh`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const newToken = response.data.token;
      this.storage.setItem(this.tokenKey, newToken);
      
      return ApiResponse.success({ token: newToken }, 'Token refreshed successfully');
    } catch (error) {
      // If refresh fails, clear authentication
      this.storage.removeItem(this.tokenKey);
      this.storage.removeItem(this.userKey);
      return ApiResponse.error('Token refresh failed', [error.message]);
    }
  }

  /**
   * Verify current token validity
   * @returns {Promise<ApiResponse>}
   */
  async verifyToken() {
    try {
      const token = this.getToken();
      if (!token) {
        return ApiResponse.error('No token found');
      }

      const response = await this.apiClient.get(`${this.authUrl}/verify`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      return ApiResponse.success(response.data, 'Token is valid');
    } catch (error) {
      // If verification fails, clear authentication
      this.storage.removeItem(this.tokenKey);
      this.storage.removeItem(this.userKey);
      return ApiResponse.error('Token verification failed', [error.message]);
    }
  }

  /**
   * Request password reset
   * @param {string} email - User email
   * @returns {Promise<ApiResponse>}
   */
  async requestPasswordReset(email) {
    try {
      await this.apiClient.post(`${this.authUrl}/forgot-password`, { email });
      return ApiResponse.success(null, 'Password reset email sent');
    } catch (error) {
      return ApiResponse.error('Failed to send password reset email', [error.message]);
    }
  }

  /**
   * Reset password with token
   * @param {string} token - Reset token
   * @param {string} newPassword - New password
   * @returns {Promise<ApiResponse>}
   */
  async resetPassword(token, newPassword) {
    try {
      await this.apiClient.post(`${this.authUrl}/reset-password`, {
        token,
        password: newPassword
      });
      
      return ApiResponse.success(null, 'Password reset successfully');
    } catch (error) {
      return ApiResponse.error('Failed to reset password', [error.message]);
    }
  }
}
