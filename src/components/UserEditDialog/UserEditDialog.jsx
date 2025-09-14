import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Box,
  Typography,
  Chip,
  FormHelperText,
} from '@mui/material';
import { Edit, Person, ContactPhone, Security } from '@mui/icons-material';
import { userApi } from '../../services/api/userApi';
import { UserEditModel, COUNTRY_CODES, USER_STATUS, VALIDATION_RULES } from '../../models/UserModel';

const UserEditDialog = ({ open, onClose, user, onSuccess }) => {
  const [userEditModel, setUserEditModel] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  // Initialize user edit model when user changes
  useEffect(() => {
    if (user) {
      const model = new UserEditModel(user);
      setUserEditModel(model);
      setValidationErrors({});
    }
  }, [user]);

  const handleChange = (field, value) => {
    if (userEditModel) {
      userEditModel.updateField(field, value);
      setUserEditModel({ ...userEditModel });
      
      // Clear validation error for this field
      if (validationErrors[field]) {
        setValidationErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[field];
          return newErrors;
        });
      }
    }
  };

  const validateForm = () => {
    if (!userEditModel) return false;
    
    const validation = userEditModel.validateChanges();
    setValidationErrors(validation.errors);
    return validation.isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!validateForm()) {
        setError('Please fix the validation errors');
        setLoading(false);
        return;
      }

      const updateData = userEditModel.toApiData();
      const response = await userApi.updateUser(user.userId, updateData);
      
      if (response.success) {
        onSuccess(response.data);
        onClose();
      } else {
        setError(response.message || 'Update failed');
      }
    } catch (err) {
      setError(err.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setError('');
    setValidationErrors({});
    setUserEditModel(null);
    onClose();
  };

  const getFieldError = (field) => {
    return validationErrors[field] || '';
  };

  const hasError = (field) => {
    return !!validationErrors[field];
  };

  if (!userEditModel) {
    return null;
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Edit color="primary" />
          Edit User - {userEditModel.fullName}
        </Box>
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Person color="primary" />
              Personal Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  value={userEditModel.firstName}
                  onChange={(e) => handleChange('firstName', e.target.value)}
                  disabled={loading}
                  error={hasError('firstName')}
                  helperText={getFieldError('firstName')}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  value={userEditModel.lastName}
                  onChange={(e) => handleChange('lastName', e.target.value)}
                  disabled={loading}
                  error={hasError('lastName')}
                  helperText={getFieldError('lastName')}
                  required
                />
              </Grid>
            </Grid>
          </Box>

          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ContactPhone color="primary" />
              Contact Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth error={hasError('countryCode')}>
                  <InputLabel>Country Code</InputLabel>
                  <Select
                    value={userEditModel.countryCode}
                    onChange={(e) => handleChange('countryCode', e.target.value)}
                    disabled={loading}
                    label="Country Code"
                  >
                    {COUNTRY_CODES.map((country) => (
                      <MenuItem key={country.code} value={country.code}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <span>{country.flag}</span>
                          <span>{country.code}</span>
                          <span style={{ color: 'text.secondary' }}>({country.country})</span>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                  {hasError('countryCode') && (
                    <FormHelperText>{getFieldError('countryCode')}</FormHelperText>
                  )}
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  value={userEditModel.phoneNumber}
                  onChange={(e) => handleChange('phoneNumber', e.target.value)}
                  disabled={loading}
                  placeholder="1234567890"
                  error={hasError('phoneNumber')}
                  helperText={getFieldError('phoneNumber')}
                  required
                />
              </Grid>
            </Grid>
          </Box>

          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Security color="primary" />
              Account Status
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth error={hasError('status')}>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={userEditModel.status}
                    onChange={(e) => handleChange('status', e.target.value)}
                    disabled={loading}
                    label="Status"
                  >
                    {Object.values(USER_STATUS).map((status) => (
                      <MenuItem key={status} value={status}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip 
                            label={status} 
                            size="small" 
                            color={status === USER_STATUS.ACTIVE ? 'success' : 
                                   status === USER_STATUS.INACTIVE ? 'warning' : 
                                   status === USER_STATUS.SUSPENDED ? 'error' : 'default'}
                          />
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                  {hasError('status') && (
                    <FormHelperText>{getFieldError('status')}</FormHelperText>
                  )}
                </FormControl>
              </Grid>
            </Grid>
          </Box>

          {userEditModel.hasChanges() && (
            <Alert severity="info" sx={{ mt: 2 }}>
              You have unsaved changes. Click "Update User" to save your changes.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button 
            type="submit" 
            variant="contained" 
            disabled={loading}
            startIcon={loading && <CircularProgress size={20} />}
          >
            {loading ? 'Updating...' : 'Update User'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default UserEditDialog;
