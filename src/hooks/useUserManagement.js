import { useState, useCallback, useRef } from 'react';
import { userApi } from '../services/api/userApi';
import { rolesApi } from '../services/api/rolesApi';
import { UserModel, UserCreateModel, UserUpdateModel, UserStatusUpdateModel } from '../models/UserModel';

/**
 * Custom hook for user management operations
 * Industry standard implementation with proper error handling and state management
 */
export const useUserManagement = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalCount: 0,
    pageSize: 10
  });

  const abortControllerRef = useRef(null);

  /**
   * Clear error state
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Handle API errors
   */
  const handleApiError = useCallback((err, operation = 'operation') => {
    console.error(`${operation} failed:`, err);
    const errorMessage = err.message || `Failed to ${operation}`;
    setError(errorMessage);
    return { success: false, message: errorMessage, error: err };
  }, []);

  /**
   * Load users with pagination and filtering
   */
  const loadUsers = useCallback(async (params = {}) => {
    const {
      page = 1,
      search = '',
      sortColumn = 'createdAt',
      sortDirection = 'asc',
      pageSize = 10
    } = params;

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    try {
      setLoading(true);
      clearError();

      const response = await userApi.getUsers({
        page,
        limit: pageSize,
        search,
        sortColumn,
        sortDirection
      });

      if (response.success) {
        // Handle different response structures
        let usersData = [];
        let paginationData = {};
        
        if (response.data?.result?.data) {
          // Structure: { data: { result: { data: [...], pagination: {...} } } }
          usersData = response.data.result.data || [];
          paginationData = response.data.result || {};
        } else if (response.data?.data) {
          // Structure: { data: { data: [...], pagination: {...} } }
          usersData = response.data.data || [];
          paginationData = response.data || {};
        } else if (Array.isArray(response.data)) {
          // Structure: { data: [...] }
          usersData = response.data || [];
        } else {
          console.warn('Unexpected API response structure:', response.data);
          usersData = [];
        }

        // Transform API data to UserModel instances
        const transformedUsers = usersData.map(userData => 
          UserModel.fromApiResponse(userData)
        );

        setUsers(transformedUsers);
        setPagination({
          currentPage: paginationData.currentPage || page,
          totalPages: paginationData.totalPages || 0,
          totalCount: paginationData.totalCount || 0,
          pageSize: paginationData.pageSize || pageSize
        });

        return { success: true, data: transformedUsers, pagination: paginationData };
      } else {
        throw new Error(response.message || 'Failed to load users');
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        return { success: false, message: 'Request cancelled' };
      }
      return handleApiError(err, 'load users');
    } finally {
      setLoading(false);
    }
  }, [handleApiError, clearError]);

  /**
   * Load roles
   */
  const loadRoles = useCallback(async () => {
    try {
      setLoading(true);
      clearError();

      const response = await rolesApi.getRoles();

      if (response.success) {
        const rolesData = response.data || [];
        setRoles(Array.isArray(rolesData) ? rolesData : []);
        return { success: true, data: rolesData };
      } else {
        // Set default roles if API fails
        const defaultRoles = [
          { id: 1, name: 'Admin', description: 'Full system access' },
          { id: 2, name: 'User', description: 'Basic user access' },
          { id: 3, name: 'Moderator', description: 'Moderate content access' }
        ];
        setRoles(defaultRoles);
        return { success: true, data: defaultRoles };
      }
    } catch (err) {
      // Set default roles if API fails
      const defaultRoles = [
        { id: 1, name: 'Admin', description: 'Full system access' },
        { id: 2, name: 'User', description: 'Basic user access' },
        { id: 3, name: 'Moderator', description: 'Moderate content access' }
      ];
      setRoles(defaultRoles);
      return { success: true, data: defaultRoles };
    } finally {
      setLoading(false);
    }
  }, [clearError]);

  /**
   * Create new user
   */
  const createUser = useCallback(async (userData) => {
    try {
      setLoading(true);
      clearError();

      // Create UserCreateModel instance for validation
      const userCreateModel = new UserCreateModel(userData);
      const validation = userCreateModel.validate();

      if (!validation.isValid) {
        return {
          success: false,
          message: 'Validation failed',
          errors: validation.errors
        };
      }

      const response = await userApi.createUser(userCreateModel.toApiData());

      if (response.success) {
        const newUser = UserModel.fromApiResponse(response.data);
        
        // Add to users list
        setUsers(prevUsers => [newUser, ...prevUsers]);
        
        // Update pagination
        setPagination(prev => ({
          ...prev,
          totalCount: prev.totalCount + 1
        }));

        return { success: true, data: newUser };
      } else {
        throw new Error(response.message || 'Failed to create user');
      }
    } catch (err) {
      return handleApiError(err, 'create user');
    } finally {
      setLoading(false);
    }
  }, [handleApiError, clearError]);

  /**
   * Update user
   */
  const updateUser = useCallback(async (userId, userData) => {
    try {
      setLoading(true);
      clearError();

      // Create UserUpdateModel instance for validation
      const userUpdateModel = new UserUpdateModel(userData);
      const validation = userUpdateModel.validate();

      if (!validation.isValid) {
        return {
          success: false,
          message: 'Validation failed',
          errors: validation.errors
        };
      }

      const response = await userApi.updateUser(userId, userUpdateModel.toApiData());

      if (response.success) {
        const updatedUser = UserModel.fromApiResponse(response.data);
        
        // Update user in list
        setUsers(prevUsers => 
          prevUsers.map(user => 
            user.userId === userId ? updatedUser : user
          )
        );

        return { success: true, data: updatedUser };
      } else {
        throw new Error(response.message || 'Failed to update user');
      }
    } catch (err) {
      return handleApiError(err, 'update user');
    } finally {
      setLoading(false);
    }
  }, [handleApiError, clearError]);

  /**
   * Update user status
   */
  const updateUserStatus = useCallback(async (userId, statusData) => {
    try {
      setLoading(true);
      clearError();

      // Create UserStatusUpdateModel instance for validation
      const statusUpdateModel = new UserStatusUpdateModel({
        userId,
        ...statusData
      });
      const validation = statusUpdateModel.validate();

      if (!validation.isValid) {
        return {
          success: false,
          message: 'Validation failed',
          errors: validation.errors
        };
      }

      const response = await userApi.updateUserStatus(userId, statusUpdateModel.toApiData());

      if (response.success) {
        const updatedUser = UserModel.fromApiResponse(response.data);
        
        // Update user in list
        setUsers(prevUsers => 
          prevUsers.map(user => 
            user.userId === userId ? { ...user, ...updatedUser } : user
          )
        );

        return { success: true, data: updatedUser };
      } else {
        throw new Error(response.message || 'Failed to update user status');
      }
    } catch (err) {
      return handleApiError(err, 'update user status');
    } finally {
      setLoading(false);
    }
  }, [handleApiError, clearError]);

  /**
   * Delete user
   */
  const deleteUser = useCallback(async (userId) => {
    try {
      setLoading(true);
      clearError();

      const response = await userApi.deleteUser(userId);

      if (response.success) {
        // Remove user from list
        setUsers(prevUsers => 
          prevUsers.filter(user => user.userId !== userId)
        );
        
        // Update pagination
        setPagination(prev => ({
          ...prev,
          totalCount: Math.max(0, prev.totalCount - 1)
        }));

        return { success: true };
      } else {
        throw new Error(response.message || 'Failed to delete user');
      }
    } catch (err) {
      return handleApiError(err, 'delete user');
    } finally {
      setLoading(false);
    }
  }, [handleApiError, clearError]);

  /**
   * Get user by ID
   */
  const getUserById = useCallback((userId) => {
    return users.find(user => user.userId === userId);
  }, [users]);

  /**
   * Search users
   */
  const searchUsers = useCallback(async (searchTerm) => {
    return loadUsers({ search: searchTerm, page: 1 });
  }, [loadUsers]);

  /**
   * Sort users
   */
  const sortUsers = useCallback(async (column, direction) => {
    return loadUsers({ sortColumn: column, sortDirection: direction });
  }, [loadUsers]);

  /**
   * Change page
   */
  const changePage = useCallback(async (page) => {
    return loadUsers({ page });
  }, [loadUsers]);

  /**
   * Refresh users
   */
  const refreshUsers = useCallback(async () => {
    return loadUsers({
      page: pagination.currentPage,
      pageSize: pagination.pageSize
    });
  }, [loadUsers, pagination.currentPage, pagination.pageSize]);

  /**
   * Get user statistics
   */
  const getUserStats = useCallback(() => {
    const stats = {
      total: users.length,
      active: users.filter(user => user.isActive).length,
      inactive: users.filter(user => !user.isActive).length,
      admins: users.filter(user => user.isAdmin).length
    };

    return stats;
  }, [users]);

  /**
   * Export users data
   */
  const exportUsers = useCallback((format = 'json') => {
    const data = users.map(user => user.getSummary());
    
    if (format === 'csv') {
      // Convert to CSV format
      const headers = Object.keys(data[0] || {}).join(',');
      const rows = data.map(user => Object.values(user).join(','));
      return [headers, ...rows].join('\n');
    }
    
    return JSON.stringify(data, null, 2);
  }, [users]);

  return {
    // State
    users,
    roles,
    loading,
    error,
    pagination,
    
    // Actions
    loadUsers,
    loadRoles,
    createUser,
    updateUser,
    updateUserStatus,
    deleteUser,
    
    // Utilities
    getUserById,
    searchUsers,
    sortUsers,
    changePage,
    refreshUsers,
    getUserStats,
    exportUsers,
    
    // Error handling
    clearError
  };
};

export default useUserManagement;
