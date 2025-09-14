import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { userApi } from '../services/api/userApi.js';
import { useAuth } from './AuthContext.jsx';

// User Action Types
const USER_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_PROFILE: 'SET_PROFILE',
  UPDATE_PROFILE: 'UPDATE_PROFILE',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_USERS: 'SET_USERS',
  ADD_USER: 'ADD_USER',
  UPDATE_USER: 'UPDATE_USER',
  REMOVE_USER: 'REMOVE_USER'
};

// Initial State
const initialState = {
  profile: null,
  loading: false,
  error: null,
  // Admin user management
  users: [],
  usersLoading: false,
  usersError: null,
  pagination: null
};

// User Reducer
function userReducer(state, action) {
  switch (action.type) {
    case USER_ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload };
      
    case USER_ACTIONS.SET_PROFILE:
      return {
        ...state,
        profile: action.payload,
        loading: false,
        error: null
      };
      
    case USER_ACTIONS.UPDATE_PROFILE:
      return {
        ...state,
        profile: { ...state.profile, ...action.payload },
        loading: false,
        error: null
      };
      
    case USER_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false
      };
      
    case USER_ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };
      
    case USER_ACTIONS.SET_USERS:
      return {
        ...state,
        users: action.payload.users || [],
        pagination: action.payload.pagination || null,
        usersLoading: false,
        usersError: null
      };
      
    case USER_ACTIONS.ADD_USER:
      return {
        ...state,
        users: [...state.users, action.payload]
      };
      
    case USER_ACTIONS.UPDATE_USER:
      return {
        ...state,
        users: state.users.map(user => 
          user.id === action.payload.id ? action.payload : user
        ),
        profile: state.profile?.id === action.payload.id ? action.payload : state.profile
      };
      
    case USER_ACTIONS.REMOVE_USER:
      return {
        ...state,
        users: state.users.filter(user => user.id !== action.payload)
      };
      
    default:
      return state;
  }
}

// Create Context
const UserContext = createContext();

// User Provider Component
export function UserProvider({ children }) {
  const [state, dispatch] = useReducer(userReducer, initialState);
  const { isAuthenticated, user } = useAuth();

  // Load user profile function
  const loadUserProfile = async () => {
    try {
      dispatch({ type: USER_ACTIONS.SET_LOADING, payload: true });
      
      if (!user || !user.userId) {
        throw new Error('User not authenticated');
      }
      
      const response = await userApi.getProfile(user.userId);
      
      if (response.success) {
        dispatch({ type: USER_ACTIONS.SET_PROFILE, payload: response.data });
        return { success: true, data: response.data };
      } else {
        dispatch({ type: USER_ACTIONS.SET_ERROR, payload: response.message });
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.message || 'Failed to load profile';
      dispatch({ type: USER_ACTIONS.SET_ERROR, payload: errorMessage });
      return { success: false, message: errorMessage };
    }
  };

  // Load user profile when authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      loadUserProfile();
    } else {
      dispatch({ type: USER_ACTIONS.SET_PROFILE, payload: null });
    }
  }, [isAuthenticated, user]);

  // User Profile Actions
  const profileActions = {
    /**
     * Load user profile
     */
    async loadProfile() {
      return await loadUserProfile();
    },

    /**
     * Update user profile
     */
    async updateProfile(profileData) {
      try {
        dispatch({ type: USER_ACTIONS.SET_LOADING, payload: true });
        
      if (!user || !user.userId) {
        throw new Error('User not authenticated');
      }
      
      const response = await userApi.updateProfile(profileData);
        
        if (response.success) {
          dispatch({ type: USER_ACTIONS.UPDATE_PROFILE, payload: response.data });
          return { success: true, data: response.data, message: response.message };
        } else {
          dispatch({ type: USER_ACTIONS.SET_ERROR, payload: response.message });
          return { success: false, message: response.message, error: response.error };
        }
      } catch (error) {
        const errorMessage = error.message || 'Failed to update profile';
        dispatch({ type: USER_ACTIONS.SET_ERROR, payload: errorMessage });
        return { success: false, message: errorMessage };
      }
    },

    /**
     * Change password
     */
    async changePassword(passwordData) {
      try {
        dispatch({ type: USER_ACTIONS.SET_LOADING, payload: true });
        
        const response = await userApi.changePassword(passwordData);
        
        dispatch({ type: USER_ACTIONS.SET_LOADING, payload: false });
        return response;
      } catch (error) {
        const errorMessage = error.message || 'Failed to change password';
        dispatch({ type: USER_ACTIONS.SET_ERROR, payload: errorMessage });
        return { success: false, message: errorMessage };
      }
    },

    /**
     * Upload avatar
     */
    async uploadAvatar(file) {
      try {
        dispatch({ type: USER_ACTIONS.SET_LOADING, payload: true });
        
        const response = await userApi.uploadAvatar(file);
        
        if (response.success) {
          dispatch({ type: USER_ACTIONS.UPDATE_PROFILE, payload: response.data });
          return { success: true, data: response.data, message: response.message };
        } else {
          dispatch({ type: USER_ACTIONS.SET_ERROR, payload: response.message });
          return { success: false, message: response.message, error: response.error };
        }
      } catch (error) {
        const errorMessage = 'Failed to upload avatar';
        dispatch({ type: USER_ACTIONS.SET_ERROR, payload: errorMessage });
        return { success: false, message: errorMessage };
      }
    }
  };

  // Admin User Management Actions
  const adminActions = {
    /**
     * Load all users (Admin only)
     */
    async loadUsers(options = {}) {
      try {
        dispatch({ type: USER_ACTIONS.SET_LOADING, payload: true });
        
        const response = await userApi.getUsers(options);
        
        if (response.success) {
          dispatch({ 
            type: USER_ACTIONS.SET_USERS, 
            payload: {
              users: response.data.users || response.data,
              pagination: response.data.pagination
            }
          });
          return { success: true, data: response.data };
        } else {
          dispatch({ type: USER_ACTIONS.SET_ERROR, payload: response.message });
          return { success: false, message: response.message };
        }
      } catch (error) {
        const errorMessage = 'Failed to load users';
        dispatch({ type: USER_ACTIONS.SET_ERROR, payload: errorMessage });
        return { success: false, message: errorMessage };
      }
    },

    /**
     * Create user (Admin only)
     */
    async createUser(userData) {
      try {
        const response = await userApi.updateUser('', userData); // Assuming create uses same endpoint
        
        if (response.success) {
          dispatch({ type: USER_ACTIONS.ADD_USER, payload: response.data });
          return { success: true, data: response.data, message: response.message };
        } else {
          return { success: false, message: response.message, error: response.error };
        }
      } catch (error) {
        return { success: false, message: 'Failed to create user' };
      }
    },

    /**
     * Update user (Admin only)
     */
    async updateUser(userId, userData) {
      try {
        const response = await userApi.updateUser(userId, userData);
        
        if (response.success) {
          dispatch({ type: USER_ACTIONS.UPDATE_USER, payload: response.data });
          return { success: true, data: response.data, message: response.message };
        } else {
          return { success: false, message: response.message, error: response.error };
        }
      } catch (error) {
        return { success: false, message: 'Failed to update user' };
      }
    },

    /**
     * Delete user (Admin only)
     */
    async deleteUser(userId) {
      try {
        const response = await userApi.deleteUser(userId);
        
        if (response.success) {
          dispatch({ type: USER_ACTIONS.REMOVE_USER, payload: userId });
          return { success: true, message: response.message };
        } else {
          return { success: false, message: response.message, error: response.error };
        }
      } catch (error) {
        return { success: false, message: 'Failed to delete user' };
      }
    }
  };

  const value = {
    ...state,
    ...profileActions,
    ...adminActions,
    // Computed properties
    hasProfile: !!state.profile,
    totalUsers: state.users.length,
    activeUsers: state.users.filter(user => user.status === 'active').length
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
}

// Custom hook to use User context
export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}