import React, { useState } from 'react';
import { useUser } from '../../contexts/UserContext.jsx';
import { useForm } from '../../hooks/useForm.js';
import { formSchemas } from '../../utils/validation.js';
import './UserProfile.css';

/**
 * EditProfileForm Component
 * Handles user profile editing with NestJS backend integration
 */
export default function EditProfileForm({ onCancel, onSuccess }) {
  const { profile, updateProfile, uploadAvatar, loading, error, clearError } = useUser();
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(profile?.avatar || null);

  const {
    values,
    errors,
    handleChange,
    handleBlur,
    validate,
    reset,
    getFieldError,
    hasFieldError,
    setValue
  } = useForm(
    {
      firstName: profile?.firstName || '',
      lastName: profile?.lastName || '',
      email: profile?.email || '',
      phone: profile?.phone || '',
      bio: profile?.bio || ''
    },
    formSchemas.profile
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();

    if (!validate()) {
      return;
    }

    try {
      // Update profile data
      const profileData = {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        phone: values.phone,
        bio: values.bio
      };

      const response = await updateProfile(profileData);
      
      if (response.success) {
        // Upload avatar if selected
        if (avatarFile) {
          const avatarResponse = await uploadAvatar(avatarFile);
          if (!avatarResponse.success) {
            console.error('Avatar upload failed:', avatarResponse.message);
          }
        }
        
        onSuccess?.(response.data);
      }
    } catch (error) {
      console.error('Profile update error:', error);
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCancel = () => {
    reset();
    setAvatarFile(null);
    setAvatarPreview(profile?.avatar || null);
    clearError();
    onCancel?.();
  };

  return (
    <div className="profile-edit">
      <div className="profile-edit-header">
        <h2>Edit Profile</h2>
        <p>Update your personal information</p>
      </div>

      <form onSubmit={handleSubmit} className="profile-edit-form">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* Avatar Section */}
        <div className="avatar-section">
          <div className="avatar-preview">
            {avatarPreview ? (
              <img src={avatarPreview} alt="Avatar Preview" />
            ) : (
              <div className="avatar-placeholder">
                {values.firstName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            )}
          </div>
          <div className="avatar-upload">
            <input
              type="file"
              id="avatar"
              accept="image/*"
              onChange={handleAvatarChange}
              className="avatar-input"
            />
            <label htmlFor="avatar" className="avatar-label">
              Change Avatar
            </label>
            <p className="avatar-hint">JPG, PNG or GIF. Max size 2MB.</p>
          </div>
        </div>

        {/* Personal Information */}
        <div className="form-section">
          <h3>Personal Information</h3>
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
            <label htmlFor="phone" className="form-label">
              Phone Number
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={values.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`form-input ${hasFieldError('phone') ? 'error' : ''}`}
              placeholder="Enter your phone number"
              disabled={loading}
            />
            {hasFieldError('phone') && (
              <span className="field-error">{getFieldError('phone')}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="bio" className="form-label">
              Bio
            </label>
            <textarea
              id="bio"
              name="bio"
              value={values.bio}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`form-textarea ${hasFieldError('bio') ? 'error' : ''}`}
              placeholder="Tell us about yourself"
              rows={4}
              disabled={loading}
            />
            {hasFieldError('bio') && (
              <span className="field-error">{getFieldError('bio')}</span>
            )}
          </div>
        </div>

        {/* Form Actions */}
        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}


