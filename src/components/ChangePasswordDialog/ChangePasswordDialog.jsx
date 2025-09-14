import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Alert,
  CircularProgress,
  IconButton,
  InputAdornment,
  FormHelperText,
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
} from '@mui/material';
import {
  Lock,
  Visibility,
  VisibilityOff,
  Security,
  CheckCircle,
  Warning,
} from '@mui/icons-material';
import { useFormValidation } from '../../hooks/useFormValidation';
import { UserChangePasswordModel, VALIDATION_RULES } from '../../models/UserModel';

const ChangePasswordDialog = ({ open, onClose, onSuccess, user }) => {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form validation rules
  const validationRules = {
    currentPassword: {
      required: true,
      validate: (value) => {
        if (!value) return 'Current password is required';
        return true;
      }
    },
    newPassword: {
      required: true,
      validate: (value) => {
        if (!value) return 'New password is required';
        if (value.length < VALIDATION_RULES.password.minLength) {
          return `Password must be at least ${VALIDATION_RULES.password.minLength} characters`;
        }
        if (value.length > VALIDATION_RULES.password.maxLength) {
          return `Password must be no more than ${VALIDATION_RULES.password.maxLength} characters`;
        }
        if (!VALIDATION_RULES.password.pattern.test(value)) {
          return VALIDATION_RULES.password.message;
        }
        return true;
      }
    },
    confirmPassword: {
      required: true,
      validate: (value, values) => {
        if (!value) return 'Please confirm your new password';
        if (value !== values.newPassword) {
          return 'Passwords do not match';
        }
        return true;
      }
    }
  };

  // Form validation hook
  const {
    values,
    errors,
    touched,
    isSubmitting,
    isValidating,
    isDirty,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    hasError,
    getFieldError,
    isFormValid,
    setValue
  } = useFormValidation({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  }, validationRules);

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (open) {
      reset();
      setError('');
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
    }
  }, [open, reset]);

  const handleFormSubmit = async (formValues) => {
    if (!user) return;

    try {
      setLoading(true);
      setError('');

      const changePasswordModel = new UserChangePasswordModel({
        userId: user.userId,
        currentPassword: formValues.currentPassword,
        newPassword: formValues.newPassword,
        confirmPassword: formValues.confirmPassword
      });

      // Validate the model
      const validation = changePasswordModel.validate();
      if (!validation.isValid) {
        setError('Please fix the validation errors');
        setLoading(false);
        return;
      }

      // Here you would call your API to change the password
      // const result = await changePasswordApi.changePassword(changePasswordModel.toApiData());
      
      // For now, simulate success
      setTimeout(() => {
        setLoading(false);
        onSuccess({ message: 'Password changed successfully' });
        onClose();
      }, 1000);

    } catch (err) {
      setError(err.message || 'Failed to change password');
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  const getPasswordStrength = (password) => {
    if (!password) return { strength: 0, label: '', color: 'default' };
    
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[@$!%*?&]/.test(password)) strength++;

    const levels = [
      { strength: 0, label: 'Very Weak', color: 'error' },
      { strength: 1, label: 'Weak', color: 'error' },
      { strength: 2, label: 'Fair', color: 'warning' },
      { strength: 3, label: 'Good', color: 'info' },
      { strength: 4, label: 'Strong', color: 'success' },
      { strength: 5, label: 'Very Strong', color: 'success' }
    ];

    return levels[strength] || levels[0];
  };

  const passwordStrength = getPasswordStrength(values.newPassword);

  if (!user) return null;

  return (
    <Dialog 
      open={open} 
      onClose={handleClose} 
      maxWidth="sm" 
      fullWidth
      PaperProps={{
        sx: { minHeight: '500px' }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Security color="primary" />
          Change Password
        </Box>
      </DialogTitle>

      <DialogContent sx={{ px: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {/* User Information */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Changing password for: {user.fullName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {user.email}
            </Typography>
          </CardContent>
        </Card>

        <form onSubmit={(e) => handleSubmit(e, handleFormSubmit)}>
          <Grid container spacing={3}>
            {/* Current Password */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Current Password"
                name="currentPassword"
                type={showCurrentPassword ? 'text' : 'password'}
                value={values.currentPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                error={hasError('currentPassword')}
                helperText={getFieldError('currentPassword')}
                disabled={loading}
                required
                InputProps={{
                  startAdornment: <Lock color="action" sx={{ mr: 1 }} />,
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        edge="end"
                      >
                        {showCurrentPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            {/* New Password */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="New Password"
                name="newPassword"
                type={showNewPassword ? 'text' : 'password'}
                value={values.newPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                error={hasError('newPassword')}
                helperText={
                  getFieldError('newPassword') || 
                  (values.newPassword && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Strength:
                      </Typography>
                      <Typography 
                        variant="caption" 
                        color={`${passwordStrength.color}.main`}
                        sx={{ fontWeight: 'bold' }}
                      >
                        {passwordStrength.label}
                      </Typography>
                    </Box>
                  ))
                }
                disabled={loading}
                required
                InputProps={{
                  startAdornment: <Lock color="action" sx={{ mr: 1 }} />,
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        edge="end"
                      >
                        {showNewPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            {/* Confirm New Password */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Confirm New Password"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={values.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                error={hasError('confirmPassword')}
                helperText={getFieldError('confirmPassword')}
                disabled={loading}
                required
                InputProps={{
                  startAdornment: <Lock color="action" sx={{ mr: 1 }} />,
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        edge="end"
                      >
                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            {/* Password Requirements */}
            <Grid item xs={12}>
              <Card variant="outlined" sx={{ p: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Password Requirements:
                </Typography>
                <Box component="ul" sx={{ m: 0, pl: 2 }}>
                  <li>At least 8 characters long</li>
                  <li>Contains uppercase and lowercase letters</li>
                  <li>Contains at least one number</li>
                  <li>Contains at least one special character (@$!%*?&)</li>
                  <li>Different from current password</li>
                </Box>
              </Card>
            </Grid>
          </Grid>
        </form>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button 
          variant="contained" 
          onClick={(e) => handleSubmit(e, handleFormSubmit)}
          disabled={!isFormValid() || loading || isValidating}
          startIcon={loading && <CircularProgress size={20} />}
        >
          {loading ? 'Changing...' : 'Change Password'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ChangePasswordDialog;
