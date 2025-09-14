import { useUser } from '../contexts/UserContext.jsx';

/**
 * Custom hook for authentication operations
 * Follows Single Responsibility Principle - only handles auth-related logic
 */
export function useAuth() {
  const {
    user,
    isAuthenticated,
    authStatus,
    loading,
    error,
    login,
    register,
    logout,
    clearError
  } = useUser();

  return {
    // State
    user,
    isAuthenticated,
    authStatus,
    loading,
    error,
    
    // Actions
    login,
    register,
    logout,
    clearError,
    
    // Computed properties
    isAdmin: user?.isAdmin || false,
    isActive: user?.isActive || false,
    fullName: user?.fullName || '',
    email: user?.email || ''
  };
}
