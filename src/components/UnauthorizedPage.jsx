import React from 'react';
import { Link } from 'react-router-dom';
import './UnauthorizedPage.css';

/**
 * UnauthorizedPage Component
 * Follows Single Responsibility Principle - only handles unauthorized access UI
 */
export default function UnauthorizedPage() {
  return (
    <div className="unauthorized-page">
      <div className="unauthorized-container">
        <div className="unauthorized-content">
          <div className="error-code">403</div>
          <h1>Access Denied</h1>
          <p>You don't have permission to access this page.</p>
          <div className="unauthorized-actions">
            <Link to="/" className="btn btn-primary">
              Go Home
            </Link>
            <Link to="/auth" className="btn btn-secondary">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
