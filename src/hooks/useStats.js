import { useState, useCallback, useEffect } from 'react';
import { statsApi } from '../services/api/statsApi';

/**
 * Custom hook for statistics management
 * Handles fetching and managing various statistics data
 */
export const useStats = () => {
  const [userStats, setUserStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    suspended: 0,
    admins: 0,
    moderators: 0,
    regularUsers: 0
  });
  
  const [dashboardStats, setDashboardStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    totalRoles: 0,
    recentLogins: 0,
    systemHealth: 'good'
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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
   * Load user statistics
   */
  const loadUserStats = useCallback(async () => {
    try {
      setLoading(true);
      clearError();

      const response = await statsApi.getUserStats();

      if (response.success) {
        setUserStats(response.data);
        return { success: true, data: response.data };
      } else {
        throw new Error(response.message || 'Failed to load user statistics');
      }
    } catch (err) {
      return handleApiError(err, 'load user statistics');
    } finally {
      setLoading(false);
    }
  }, [handleApiError, clearError]);

  /**
   * Load dashboard statistics
   */
  const loadDashboardStats = useCallback(async () => {
    try {
      setLoading(true);
      clearError();

      const response = await statsApi.getDashboardStats();

      if (response.success) {
        setDashboardStats(response.data);
        return { success: true, data: response.data };
      } else {
        throw new Error(response.message || 'Failed to load dashboard statistics');
      }
    } catch (err) {
      return handleApiError(err, 'load dashboard statistics');
    } finally {
      setLoading(false);
    }
  }, [handleApiError, clearError]);

  /**
   * Load all statistics
   */
  const loadAllStats = useCallback(async () => {
    try {
      setLoading(true);
      clearError();

      const [userStatsResult, dashboardStatsResult] = await Promise.all([
        statsApi.getUserStats(),
        statsApi.getDashboardStats()
      ]);

      if (userStatsResult.success) {
        setUserStats(userStatsResult.data);
      }

      if (dashboardStatsResult.success) {
        setDashboardStats(dashboardStatsResult.data);
      }

      return {
        success: userStatsResult.success && dashboardStatsResult.success,
        userStats: userStatsResult.data,
        dashboardStats: dashboardStatsResult.data
      };
    } catch (err) {
      return handleApiError(err, 'load all statistics');
    } finally {
      setLoading(false);
    }
  }, [handleApiError, clearError]);

  /**
   * Get user statistics summary
   */
  const getUserStatsSummary = useCallback(() => {
    return {
      total: userStats.total,
      active: userStats.active,
      inactive: userStats.inactive,
      suspended: userStats.suspended,
      admins: userStats.admins,
      moderators: userStats.moderators,
      regularUsers: userStats.regularUsers,
      activePercentage: userStats.total > 0 ? Math.round((userStats.active / userStats.total) * 100) : 0,
      inactivePercentage: userStats.total > 0 ? Math.round((userStats.inactive / userStats.total) * 100) : 0
    };
  }, [userStats]);

  /**
   * Get dashboard statistics summary
   */
  const getDashboardStatsSummary = useCallback(() => {
    return {
      totalUsers: dashboardStats.totalUsers,
      activeUsers: dashboardStats.activeUsers,
      inactiveUsers: dashboardStats.inactiveUsers,
      totalRoles: dashboardStats.totalRoles,
      recentLogins: dashboardStats.recentLogins,
      systemHealth: dashboardStats.systemHealth,
      userGrowthRate: 0, // This would be calculated based on historical data
      systemUptime: '99.9%' // This would come from system monitoring
    };
  }, [dashboardStats]);

  return {
    // State
    userStats,
    dashboardStats,
    loading,
    error,
    
    // Actions
    loadUserStats,
    loadDashboardStats,
    loadAllStats,
    
    // Utilities
    getUserStatsSummary,
    getDashboardStatsSummary,
    clearError
  };
};

export default useStats;


