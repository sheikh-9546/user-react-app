import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api/authApi';
import { userApi } from '../services/api/userApi';

const AuthContext = createContext();

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on app start
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('auth_token');
    
    console.log('AuthContext - Checking saved user:', !!savedUser);
    console.log('AuthContext - Checking saved token:', !!savedToken);
    
    if (savedUser && savedToken) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        setIsAuthenticated(true);
        console.log('AuthContext - User loaded from localStorage:', userData);
      } catch (error) {
        console.error('AuthContext - Error parsing saved user:', error);
        // Clear invalid data
        localStorage.removeItem('user');
        localStorage.removeItem('auth_token');
        setIsAuthenticated(false);
      }
    } else {
      // Clear any partial data
      if (savedUser && !savedToken) {
        localStorage.removeItem('user');
      }
      if (savedToken && !savedUser) {
        localStorage.removeItem('auth_token');
      }
      setIsAuthenticated(false);
    }
    setLoading(false);
  }, []);

  // Update authentication state when user changes
  useEffect(() => {
    const hasToken = !!localStorage.getItem('auth_token');
    const isAuth = !!user && hasToken;
    console.log('AuthContext - Updating isAuthenticated:', isAuth, 'user:', !!user, 'token:', hasToken);
    setIsAuthenticated(isAuth);
  }, [user]);

  const login = async (email, password) => {
    try {
      setLoading(true);
      const response = await authApi.login({ email, password });
      
      if (response.success) {
        // Extract user data from the correct location in the response
        const userData = response.data.result;
        console.log('AuthContext - Login successful, setting user:', userData);
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Store the access token for API calls
        if (userData.accessToken) {
          console.log('AuthContext - Storing access token');
          localStorage.setItem('auth_token', userData.accessToken);
        } else {
          console.log('AuthContext - No access token in response');
        }
        
        console.log('AuthContext - User state after login:', userData);
        console.log('AuthContext - Token stored:', !!localStorage.getItem('auth_token'));
        
        return userData;
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error) {
      throw new Error(error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      const response = await authApi.register(userData);
      
      if (response.success) {
        // Extract user data from the correct location in the response
        const newUser = response.data.result;
        setUser(newUser);
        localStorage.setItem('user', JSON.stringify(newUser));
        
        // Store the access token for API calls
        if (newUser.accessToken) {
          localStorage.setItem('auth_token', newUser.accessToken);
        }
        
        return newUser;
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (error) {
      throw new Error(error.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
      localStorage.removeItem('user');
      localStorage.removeItem('auth_token');
    }
  };

  const updateProfile = async (profileData) => {
    try {
      if (!user) {
        throw new Error('User not found');
      }
      
      const response = await userApi.updateProfile(profileData);
      
      if (response.success) {
        const updatedUser = { ...user, ...response.data };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        return updatedUser;
      } else {
        throw new Error(response.message || 'Profile update failed');
      }
    } catch (error) {
      throw new Error(error.message || 'Profile update failed');
    }
  };

  // More robust authentication check - use state instead of direct localStorage access
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const value = {
    user,
    login,
    register,
    logout,
    updateProfile,
    loading,
    isAuthenticated,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}