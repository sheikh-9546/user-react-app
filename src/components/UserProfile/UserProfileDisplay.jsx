import React from 'react';
import { useUser } from '../../contexts/UserContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import './UserProfile.css';

/**
 * UserProfileDisplay Component
 * Displays user profile information
 */
export default function UserProfileDisplay({ onEdit }) {
  const { profile, loading } = useUser();
  const { user } = useAuth();

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner">Loading profile...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-error">
        <p>Profile not found</p>
        <button onClick={onEdit} className="btn btn-primary">
          Create Profile
        </button>
      </div>
    );
  }

  return (
    <div className="profile-display">
      <div className="profile-header">
        <div className="profile-avatar">
          {profile.avatar ? (
            <img src={profile.avatar} alt="Profile Avatar" />
          ) : (
            <div className="avatar-placeholder">
              {profile.firstName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
          )}
        </div>
        <div className="profile-info">
          <h2>{profile.firstName} {profile.lastName}</h2>
          <p className="profile-email">{profile.email}</p>
          <div className="profile-badges">
            <span className={`role-badge role-${profile.role}`}>
              {profile.role?.charAt(0).toUpperCase() + profile.role?.slice(1)}
            </span>
            <span className={`status-badge status-${profile.status}`}>
              {profile.status?.charAt(0).toUpperCase() + profile.status?.slice(1)}
            </span>
          </div>
        </div>
        <button onClick={onEdit} className="edit-button">
          Edit Profile
        </button>
      </div>

      <div className="profile-details">
        <div className="detail-section">
          <h3>Personal Information</h3>
          <div className="detail-grid">
            <div className="detail-item">
              <label>First Name</label>
              <span>{profile.firstName || 'Not provided'}</span>
            </div>
            <div className="detail-item">
              <label>Last Name</label>
              <span>{profile.lastName || 'Not provided'}</span>
            </div>
            <div className="detail-item">
              <label>Email</label>
              <span>{profile.email}</span>
            </div>
            <div className="detail-item">
              <label>Phone</label>
              <span>{profile.phone || 'Not provided'}</span>
            </div>
          </div>
        </div>

        <div className="detail-section">
          <h3>Account Information</h3>
          <div className="detail-grid">
            <div className="detail-item">
              <label>Role</label>
              <span className={`role-badge role-${profile.role}`}>
                {profile.role?.charAt(0).toUpperCase() + profile.role?.slice(1)}
              </span>
            </div>
            <div className="detail-item">
              <label>Status</label>
              <span className={`status-badge status-${profile.status}`}>
                {profile.status?.charAt(0).toUpperCase() + profile.status?.slice(1)}
              </span>
            </div>
            <div className="detail-item">
              <label>Member Since</label>
              <span>{new Date(profile.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="detail-item">
              <label>Last Updated</label>
              <span>{new Date(profile.updatedAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {profile.bio && (
          <div className="detail-section">
            <h3>About</h3>
            <p className="profile-bio">{profile.bio}</p>
          </div>
        )}
      </div>
    </div>
  );
}
