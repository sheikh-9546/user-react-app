import React, { useState } from 'react';
import LoginForm from './LoginForm.jsx';
import RegisterForm from './RegisterForm.jsx';
import './AuthPage.css';

/**
 * AuthPage Component
 * Follows Single Responsibility Principle - only handles authentication page layout and form switching
 */
export default function AuthPage({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);

  const handleAuthSuccess = (userData) => {
    onAuthSuccess?.(userData);
  };

  const switchToRegister = () => {
    setIsLogin(false);
  };

  const switchToLogin = () => {
    setIsLogin(true);
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-background">
          <div className="auth-content">
            <div className="auth-branding">
              <h1>Welcome to Our Platform</h1>
              <p>Join thousands of users who trust us with their data</p>
            </div>
          </div>
        </div>
        
        <div className="auth-form-section">
          {isLogin ? (
            <LoginForm 
              onSuccess={handleAuthSuccess}
              onSwitchToRegister={switchToRegister}
            />
          ) : (
            <RegisterForm 
              onSuccess={handleAuthSuccess}
              onSwitchToLogin={switchToLogin}
            />
          )}
        </div>
      </div>
    </div>
  );
}
