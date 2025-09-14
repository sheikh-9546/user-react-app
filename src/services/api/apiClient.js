import { API_CONFIG, HTTP_STATUS } from '../../config/api.config.js';

/**
 * HTTP Client for NestJS API
 * Handles authentication, error handling, and request/response transformation
 */
class ApiClient {
  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
    this.timeout = API_CONFIG.TIMEOUT;
    this.retryAttempts = API_CONFIG.RETRY_ATTEMPTS;
  }

  /**
   * Get authentication headers
   */
  getAuthHeaders() {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  /**
   * Get stored token
   */
  getToken() {
    return localStorage.getItem('auth_token');
  }

  /**
   * Set token in storage
   */
  setToken(token) {
    localStorage.setItem('auth_token', token);
  }

  /**
   * Remove token from storage
   */
  removeToken() {
    localStorage.removeItem('auth_token');
  }

  /**
   * Handle API errors
   */
  handleError(error) {
    console.error('API Error:', error);

    if (error.response) {
      const { status, data } = error.response;
      
      switch (status) {
        case HTTP_STATUS.UNAUTHORIZED:
          this.removeToken();
          window.location.href = '/login';
          return { message: 'Session expired. Please login again.', type: 'unauthorized' };
        
        case HTTP_STATUS.FORBIDDEN:
          return { message: 'Access denied', type: 'forbidden' };
        
        case HTTP_STATUS.NOT_FOUND:
          return { message: 'Resource not found', type: 'not_found' };
        
        case HTTP_STATUS.CONFLICT:
          return { message: data.message || 'Resource already exists', type: 'conflict' };
        
        case HTTP_STATUS.BAD_REQUEST:
          return { 
            message: data.message || 'Invalid request', 
            type: 'validation',
            errors: data.errors || []
          };
        
        default:
          return { 
            message: data.message || 'An error occurred', 
            type: 'error' 
          };
      }
    }

    if (error.request) {
      return { message: 'Network error. Please check your connection.', type: 'network' };
    }

    return { message: 'An unexpected error occurred', type: 'unknown' };
  }

  /**
   * Make HTTP request with retry logic
   */
  async request(url, options = {}) {
    // Automatically prepend API prefix if not already present
    const apiUrl = url.startsWith('/api/') ? url : `${API_CONFIG.API_PREFIX}${url}`;
    const fullUrl = apiUrl.startsWith('http') ? apiUrl : `${this.baseURL}${apiUrl}`;
    
    const config = {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...this.getAuthHeaders(),
        ...options.headers
      },
      ...options
    };

    // Add body for non-GET requests
    if (config.method !== 'GET' && options.data) {
      config.body = JSON.stringify(options.data);
    }

    let lastError;
    
    for (let attempt = 0; attempt <= this.retryAttempts; attempt++) {
      try {
        const response = await fetch(fullUrl, config);
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          const error = new Error(errorData.message || `HTTP ${response.status}`);
          error.response = { status: response.status, data: errorData };
          throw error;
        }

        const data = await response.json();
        return { data, status: response.status, headers: response.headers };
      } catch (error) {
        lastError = error;
        
        // Don't retry on client errors (4xx)
        if (error.response && error.response.status >= 400 && error.response.status < 500) {
          break;
        }
        
        // Wait before retry (exponential backoff)
        if (attempt < this.retryAttempts) {
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
        }
      }
    }

    throw lastError;
  }

  /**
   * GET request
   */
  async get(url, options = {}) {
    return this.request(url, { ...options, method: 'GET' });
  }

  /**
   * POST request
   */
  async post(url, data, options = {}) {
    return this.request(url, { ...options, method: 'POST', data });
  }

  /**
   * PUT request
   */
  async put(url, data, options = {}) {
    return this.request(url, { ...options, method: 'PUT', data });
  }

  /**
   * PATCH request
   */
  async patch(url, data, options = {}) {
    return this.request(url, { ...options, method: 'PATCH', data });
  }

  /**
   * DELETE request
   */
  async delete(url, options = {}) {
    return this.request(url, { ...options, method: 'DELETE' });
  }

  /**
   * Upload file
   */
  async upload(url, file, options = {}) {
    const formData = new FormData();
    formData.append('file', file);

    return this.request(url, {
      ...options,
      method: 'POST',
      body: formData,
      headers: {
        ...this.getAuthHeaders(),
        // Don't set Content-Type for FormData
        ...options.headers
      }
    });
  }
}

// Create and export singleton instance
export const apiClient = new ApiClient();
export default apiClient;
