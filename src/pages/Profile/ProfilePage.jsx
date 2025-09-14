import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import UserProfileDisplay from '../../components/UserProfile/UserProfileDisplay.jsx';
import EditProfileForm from '../../components/UserProfile/EditProfileForm.jsx';
import './ProfilePage.css';

/**
 * ProfilePage Component
 * Handles user profile display and editing
 */
export default function ProfilePage() {
  const { isAuthenticated } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  if (!isAuthenticated) {
    return (
      <div className="profile-page">
        <div className="profile-error">
          <h2>Access Denied</h2>
          <p>Please log in to view your profile.</p>
        </div>
      </div>
    );
  }

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleSuccess = (updatedProfile) => {
    setIsEditing(false);
    // Profile will be automatically updated in context
  };

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-header">
          <h1>My Profile</h1>
          <p>Manage your personal information and account settings</p>
        </div>

        <div className="profile-content">
          {isEditing ? (
            <EditProfileForm
              onCancel={handleCancel}
              onSuccess={handleSuccess}
            />
          ) : (
            <UserProfileDisplay
              onEdit={handleEdit}
            />
          )}
        </div>
      </div>
    </div>
  );
}
