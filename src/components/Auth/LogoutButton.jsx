import React from 'react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import './AuthForm.css';

/**
 * LogoutButton Component
 * Handles user logout with NestJS backend integration
 */
export default function LogoutButton({ className = '', children, ...props }) {
  const { logout, loading } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const response = await logout();
    
    if (response.success) {
      navigate('/');
    }
  };

  return (
    <button
      className={`logout-button ${className}`}
      onClick={handleLogout}
      disabled={loading}
      {...props}
    >
      {loading ? 'Logging out...' : (children || 'Logout')}
    </button>
  );
}
