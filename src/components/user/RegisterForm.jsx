import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { useForm } from '../../hooks/useForm.js';
import { formSchemas, validationUtils } from '../../utils/validation.js';
import './RegisterForm.css';

/**
 * RegisterForm Component
 * Follows Single Responsibility Principle - only handles registration form UI and logic
 */
export default function RegisterForm({ onSuccess, onSwitchToLogin }) {
  const { register, loading, error, clearError } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    values,
    errors,
    handleChange,
    handleBlur,
    validate,
    reset,
    getFieldError,
    hasFieldError
  } = useForm(
    { 
      email: '', 
      password: '', 
      confirmPassword: '', 
      firstName: '', 
      lastName: '' 
    },
    formSchemas.register
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();

    if (!validate()) {
      return;
    }

    const response = await register(
      values.email,
      values.password,
      values.firstName,
      values.lastName
    );
    
    if (response.success) {
      reset();
      onSuccess?.(response.data);
    }
  };

  const togglePasswordVisibility = (field) => {
    if (field === 'password') {
      setShowPassword(!showPassword);
    } else {
      setShowConfirmPassword(!showConfirmPassword);
    }
  };

  const passwordStrength = validationUtils.getPasswordStrength(values.password);

  return (
    <div className="register-form-container">
      <div className="register-form-card">
        <div className="register-form-header">
          <h2>Create Account</h2>
          <p>Join us today and get started</p>
        </div>

        <form onSubmit={handleSubmit} className="register-form">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName" className="form-label">
                First Name
              </label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={values.firstName}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`form-input ${hasFieldError('firstName') ? 'error' : ''}`}
                placeholder="Enter your first name"
                disabled={loading}
              />
              {hasFieldError('firstName') && (
                <span className="field-error">{getFieldError('firstName')}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="lastName" className="form-label">
                Last Name
              </label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={values.lastName}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`form-input ${hasFieldError('lastName') ? 'error' : ''}`}
                placeholder="Enter your last name"
                disabled={loading}
              />
              {hasFieldError('lastName') && (
                <span className="field-error">{getFieldError('lastName')}</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`form-input ${hasFieldError('email') ? 'error' : ''}`}
              placeholder="Enter your email"
              disabled={loading}
            />
            {hasFieldError('email') && (
              <span className="field-error">{getFieldError('email')}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <div className="password-input-container">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`form-input ${hasFieldError('password') ? 'error' : ''}`}
                placeholder="Create a password"
                disabled={loading}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => togglePasswordVisibility('password')}
                disabled={loading}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {values.password && (
              <div className="password-strength">
                <div className="strength-bar">
                  <div 
                    className={`strength-fill strength-${passwordStrength.score}`}
                  ></div>
                </div>
                <span className={`strength-label strength-${passwordStrength.score}`}>
                  {passwordStrength.label}
                </span>
              </div>
            )}
            {hasFieldError('password') && (
              <span className="field-error">{getFieldError('password')}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword" className="form-label">
              Confirm Password
            </label>
            <div className="password-input-container">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirmPassword"
                name="confirmPassword"
                value={values.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`form-input ${hasFieldError('confirmPassword') ? 'error' : ''}`}
                placeholder="Confirm your password"
                disabled={loading}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => togglePasswordVisibility('confirmPassword')}
                disabled={loading}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {hasFieldError('confirmPassword') && (
              <span className="field-error">{getFieldError('confirmPassword')}</span>
            )}
          </div>

          <div className="form-options">
            <label className="checkbox-container">
              <input type="checkbox" required />
              <span className="checkmark"></span>
              I agree to the{' '}
              <a href="#" className="terms-link">Terms of Service</a>{' '}
              and{' '}
              <a href="#" className="terms-link">Privacy Policy</a>
            </label>
          </div>

          <button
            type="submit"
            className="submit-button"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="form-footer">
          <p>
            Already have an account?{' '}
            <button
              type="button"
              className="switch-form-button"
              onClick={onSwitchToLogin}
            >
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
