import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, user, loading } = useAuth();

  console.log('ProtectedRoute - Loading:', loading);
  console.log('ProtectedRoute - User:', user);
  console.log('ProtectedRoute - IsAuthenticated:', isAuthenticated);
  console.log('ProtectedRoute - Token in localStorage:', !!localStorage.getItem('auth_token'));

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '18px'
      }}>
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log('ProtectedRoute - Redirecting to login because not authenticated');
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && user?.role !== 'admin') {
    console.log('ProtectedRoute - Redirecting to unauthorized because not admin');
    return <Navigate to="/unauthorized" replace />;
  }

  console.log('ProtectedRoute - Rendering children');
  return children;
}