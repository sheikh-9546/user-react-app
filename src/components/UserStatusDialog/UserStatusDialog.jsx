import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Typography,
  Box,
  Chip,
  TextField,
  FormHelperText,
  Divider,
  Card,
  CardContent,
  Avatar,
  Grid,
} from '@mui/material';
import {
  Settings,
  Person,
  Email,
  Phone,
  Security,
  Warning,
  CheckCircle,
  Block,
  PlayArrow,
  Pause,
} from '@mui/icons-material';
import { useFormValidation } from '../../hooks/useFormValidation';
import { useUserManagement } from '../../hooks/useUserManagement';
import { UserStatusUpdateModel, USER_STATUS } from '../../models/UserModel';

const UserStatusDialog = ({ open, onClose, user, onSuccess }) => {
  const { updateUserStatus, loading, error, clearError } = useUserManagement();
  const [reason, setReason] = useState('');

  // Form validation rules
  const validationRules = {
    status: {
      required: true,
      validate: (value) => {
        if (!Object.values(USER_STATUS).includes(value)) {
          return 'Please select a valid status';
        }
        return true;
      }
    },
    reason: {
      required: false,
      maxLength: 500,
      validate: (value) => {
        if (value && value.length > 500) {
          return 'Reason must be no more than 500 characters';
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
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    hasError,
    getFieldError,
    isFormValid,
    setValue
  } = useFormValidation({
    status: user?.status || USER_STATUS.ACTIVE,
    reason: ''
  }, validationRules);

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (open && user) {
      setValue('status', user.status || USER_STATUS.ACTIVE);
      setReason('');
      clearError();
    }
  }, [open, user, setValue, clearError]);

  const handleFormSubmit = async (formValues) => {
    if (!user) return;

    try {
      const statusUpdateModel = new UserStatusUpdateModel({
        userId: user.userId,
        status: formValues.status,
        reason: formValues.reason
      });

      const result = await updateUserStatus(user.userId, statusUpdateModel.toApiData());
      
      if (result.success) {
        onSuccess(result.data);
        onClose();
      }
    } catch (err) {
      console.error('Status update failed:', err);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case USER_STATUS.ACTIVE:
        return <CheckCircle color="success" />;
      case USER_STATUS.INACTIVE:
        return <Pause color="warning" />;
      case USER_STATUS.SUSPENDED:
        return <Block color="error" />;
      default:
        return <Warning color="default" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case USER_STATUS.ACTIVE:
        return 'success';
      case USER_STATUS.INACTIVE:
        return 'warning';
      case USER_STATUS.SUSPENDED:
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusDescription = (status) => {
    switch (status) {
      case USER_STATUS.ACTIVE:
        return 'User can access the system and perform all allowed operations';
      case USER_STATUS.INACTIVE:
        return 'User account is temporarily disabled but can be reactivated';
      case USER_STATUS.SUSPENDED:
        return 'User account is suspended due to policy violations or security concerns';
      default:
        return 'Unknown status';
    }
  };

  const isStatusChange = () => {
    return user && values.status !== user.status;
  };

  const isDangerousStatusChange = () => {
    return isStatusChange() && values.status === USER_STATUS.SUSPENDED;
  };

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
          <Settings color="primary" />
          Update User Status
        </Box>
      </DialogTitle>

      <DialogContent sx={{ px: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={clearError}>
            {error}
          </Alert>
        )}

        {/* User Information Card */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                {user.initials}
              </Avatar>
              <Box>
                <Typography variant="h6">{user.fullName}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {user.email}
                </Typography>
              </Box>
            </Box>
            
            <Divider sx={{ my: 2 }} />
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Email color="action" fontSize="small" />
                  <Typography variant="body2" color="text.secondary">
                    {user.email}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Phone color="action" fontSize="small" />
                  <Typography variant="body2" color="text.secondary">
                    {user.fullPhoneNumber}
                  </Typography>
                </Box>
              </Grid>
            </Grid>

            <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <Security color="action" fontSize="small" />
              <Typography variant="body2" color="text.secondary">
                Current Status: 
              </Typography>
              <Chip 
                label={user.status} 
                color={getStatusColor(user.status)}
                size="small"
                icon={getStatusIcon(user.status)}
              />
            </Box>
          </CardContent>
        </Card>

        {/* Status Update Form */}
        <form onSubmit={(e) => handleSubmit(e, handleFormSubmit)}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Security color="primary" />
              Status Update
            </Typography>
            
            <FormControl fullWidth error={hasError('status')} sx={{ mb: 2 }}>
              <InputLabel>New Status</InputLabel>
              <Select
                name="status"
                value={values.status}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isSubmitting}
                label="New Status"
              >
                {Object.values(USER_STATUS).map((status) => (
                  <MenuItem key={status} value={status}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                      {getStatusIcon(status)}
                      <Box>
                        <Typography variant="body1">{status}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {getStatusDescription(status)}
                        </Typography>
                      </Box>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
              {hasError('status') && (
                <FormHelperText>{getFieldError('status')}</FormHelperText>
              )}
            </FormControl>

            {isStatusChange() && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Status Change: {user.status} → {values.status}
                </Typography>
                {isDangerousStatusChange() && (
                  <Alert severity="warning" sx={{ mt: 1 }}>
                    <Typography variant="body2">
                      <strong>Warning:</strong> Suspending a user will immediately revoke their access to the system.
                    </Typography>
                  </Alert>
                )}
              </Box>
            )}

            <TextField
              fullWidth
              label="Reason for Status Change (Optional)"
              name="reason"
              value={values.reason}
              onChange={handleChange}
              onBlur={handleBlur}
              error={hasError('reason')}
              helperText={getFieldError('reason') || 'Provide a reason for the status change (recommended for audit purposes)'}
              disabled={isSubmitting}
              multiline
              rows={3}
              placeholder="e.g., User requested account suspension, Policy violation, Security concern..."
            />
          </Box>
        </form>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={handleClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button 
          variant="contained" 
          onClick={(e) => handleSubmit(e, handleFormSubmit)}
          disabled={!isFormValid() || isSubmitting || !isStatusChange()}
          startIcon={isSubmitting && <CircularProgress size={20} />}
          color={isDangerousStatusChange() ? 'error' : 'primary'}
        >
          {isSubmitting ? 'Updating...' : 'Update Status'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UserStatusDialog;