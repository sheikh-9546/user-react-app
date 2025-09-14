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
  IconButton,
  InputAdornment,
  FormHelperText,
  Box,
  Typography,
  Chip,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  PersonAdd,
  CheckCircle,
  Security,
  ContactPhone,
  Email,
} from '@mui/icons-material';
import { useFormValidation } from '../../hooks/useFormValidation';
import { useUserManagement } from '../../hooks/useUserManagement';
import { UserAddModel, COUNTRY_CODES, VALIDATION_RULES } from '../../models/UserModel';

const UserCreateDialog = ({ open, onClose, onSuccess }) => {
  const { createUser, loadRoles, roles, loading, error, clearError } = useUserManagement();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [createdUser, setCreatedUser] = useState(null);

  // Form validation rules
  const validationRules = {
    firstName: VALIDATION_RULES.firstName,
    lastName: VALIDATION_RULES.lastName,
    email: {
      ...VALIDATION_RULES.email,
      asyncValidate: async (value) => {
        // Add email uniqueness check here if needed
        return true;
      }
    },
    phoneNumber: VALIDATION_RULES.phoneNumber,
    countryCode: VALIDATION_RULES.countryCode,
    password: VALIDATION_RULES.password,
    confirmPassword: {
      required: true,
      validate: (value, values) => {
        if (value !== values.password) {
          return 'Passwords do not match';
        }
        return true;
      }
    },
    roleId: {
      required: true,
      validate: (value) => {
        if (!value || value < 1) {
          return 'Please select a role';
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
    firstName: '',
    lastName: '',
    email: '',
    countryCode: '+1',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    roleId: 1,
  }, validationRules);

  // Load roles when dialog opens
  useEffect(() => {
    if (open) {
      loadRoles();
      clearError();
    }
  }, [open, loadRoles, clearError]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      reset();
      setActiveStep(0);
      setCreatedUser(null);
      setShowPassword(false);
      setShowConfirmPassword(false);
    }
  }, [open, reset]);

  const handleFormSubmit = async (formValues) => {
    try {
      const userAddModel = new UserAddModel(formValues);
      const result = await createUser(userAddModel.toApiData());
      
      if (result.success) {
        setCreatedUser(result.data);
        setActiveStep(2); // Success step
        onSuccess(result.data);
      }
    } catch (err) {
      console.error('User creation failed:', err);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  const handleNext = () => {
    setActiveStep(prev => prev + 1);
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ContactPhone color="primary" />
              Personal Information
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  name="firstName"
                  value={values.firstName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={hasError('firstName')}
                  helperText={getFieldError('firstName')}
                  disabled={isSubmitting}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  name="lastName"
                  value={values.lastName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={hasError('lastName')}
                  helperText={getFieldError('lastName')}
                  disabled={isSubmitting}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Email Address"
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={hasError('email')}
                  helperText={getFieldError('email')}
                  disabled={isSubmitting}
                  required
                  InputProps={{
                    startAdornment: <Email color="action" sx={{ mr: 1 }} />
                  }}
                />
              </Grid>
            </Grid>
          </Box>
        );

      case 1:
        return (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ContactPhone color="primary" />
              Contact Information
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth error={hasError('countryCode')}>
                  <InputLabel>Country Code</InputLabel>
                  <Select
                    name="countryCode"
                    value={values.countryCode}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    disabled={isSubmitting}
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
                  name="phoneNumber"
                  value={values.phoneNumber}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={hasError('phoneNumber')}
                  helperText={getFieldError('phoneNumber')}
                  disabled={isSubmitting}
                  placeholder="1234567890"
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth error={hasError('roleId')}>
                  <InputLabel>Role</InputLabel>
                  <Select
                    name="roleId"
                    value={values.roleId}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    disabled={isSubmitting}
                    label="Role"
                  >
                    {roles.map((role) => (
                      <MenuItem key={role.id} value={role.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip 
                            label={role.name} 
                            size="small" 
                            color={role.id === 1 ? 'primary' : 'default'}
                          />
                          {role.description && (
                            <Typography variant="body2" color="text.secondary">
                              {role.description}
                            </Typography>
                          )}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                  {hasError('roleId') && (
                    <FormHelperText>{getFieldError('roleId')}</FormHelperText>
                  )}
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        );

      case 2:
        return (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Security color="primary" />
              Security Settings
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={hasError('password')}
                  helperText={getFieldError('password')}
                  disabled={isSubmitting}
                  required
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Confirm Password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={values.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={hasError('confirmPassword')}
                  helperText={getFieldError('confirmPassword')}
                  disabled={isSubmitting}
                  required
                  InputProps={{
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
            </Grid>
          </Box>
        );

      case 3:
        return (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CheckCircle color="success" sx={{ fontSize: 64, mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              User Created Successfully!
            </Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom>
              {createdUser?.fullName} has been added to the system.
            </Typography>
            <Box sx={{ mt: 3 }}>
              <Chip 
                label={`Email: ${createdUser?.email}`} 
                color="primary" 
                variant="outlined"
                sx={{ mr: 1, mb: 1 }}
              />
              <Chip 
                label={`Phone: ${createdUser?.fullPhoneNumber}`} 
                color="secondary" 
                variant="outlined"
                sx={{ mr: 1, mb: 1 }}
              />
              <Chip 
                label={`Role: ${createdUser?.role?.name || 'User'}`} 
                color="default" 
                variant="outlined"
              />
            </Box>
          </Box>
        );

      default:
        return null;
    }
  };

  const steps = [
    'Personal Information',
    'Contact Information', 
    'Security Settings',
    'Confirmation'
  ];

  return (
    <Dialog 
      open={open} 
      onClose={handleClose} 
      maxWidth="md" 
      fullWidth
      PaperProps={{
        sx: { minHeight: '600px' }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PersonAdd color="primary" />
          Create New User
        </Box>
      </DialogTitle>

      <DialogContent sx={{ px: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={clearError}>
            {error}
          </Alert>
        )}

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {activeStep < 3 ? (
          <form onSubmit={(e) => handleSubmit(e, handleFormSubmit)}>
            {getStepContent(activeStep)}
          </form>
        ) : (
          getStepContent(activeStep)
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        {activeStep < 3 ? (
          <>
            <Button onClick={handleClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Box sx={{ flex: 1 }} />
            {activeStep > 0 && (
              <Button onClick={handleBack} disabled={isSubmitting}>
                Back
              </Button>
            )}
            {activeStep < 2 ? (
              <Button 
                variant="contained" 
                onClick={handleNext}
                disabled={!isFormValid() || isValidating}
              >
                Next
              </Button>
            ) : (
              <Button 
                type="submit"
                variant="contained" 
                disabled={!isFormValid() || isSubmitting || isValidating}
                startIcon={isSubmitting && <CircularProgress size={20} />}
                onClick={(e) => handleSubmit(e, handleFormSubmit)}
              >
                {isSubmitting ? 'Creating...' : 'Create User'}
              </Button>
            )}
          </>
        ) : (
          <Button 
            variant="contained" 
            onClick={handleClose}
            startIcon={<CheckCircle />}
          >
            Done
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default UserCreateDialog;