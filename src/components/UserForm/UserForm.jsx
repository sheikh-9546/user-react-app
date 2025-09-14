import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  IconButton,
  InputAdornment,
  FormHelperText,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Chip,
  Collapse,
  Paper,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Switch,
  FormControlLabel,
  Tooltip,
  Fade,
} from '@mui/material';
import {
  Person,
  ContactPhone,
  Security,
  Email,
  Visibility,
  VisibilityOff,
  ExpandMore,
  CheckCircle,
  Warning,
  Info,
  PersonAdd,
  Settings,
  Lock,
  Public,
} from '@mui/icons-material';
import { useFormValidation } from '../../hooks/useFormValidation';
import { useUserManagement } from '../../hooks/useUserManagement';
import { UserAddModel, UserEditModel, COUNTRY_CODES, USER_STATUS, VALIDATION_RULES } from '../../models/UserModel';

const UserForm = ({ 
  open, 
  onClose, 
  onSuccess, 
  mode = 'create', // 'create' or 'edit'
  user = null,
  title = 'Create New User'
}) => {
  const { createUser, updateUser, loadRoles, roles, loading, error, clearError } = useUserManagement();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    personal: true,
    contact: true,
    security: true,
    settings: false
  });
  const [formMode, setFormMode] = useState(mode);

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
    password: {
      ...VALIDATION_RULES.password,
      required: mode === 'create'
    },
    confirmPassword: {
      required: mode === 'create',
      validate: (value, values) => {
        if (mode === 'create' && value !== values.password) {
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
    },
    status: {
      required: true,
      validate: (value) => {
        if (!Object.values(USER_STATUS).includes(value)) {
          return 'Please select a valid status';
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
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    countryCode: user?.countryCode || '+1',
    phoneNumber: user?.phoneNumber || '',
    password: '',
    confirmPassword: '',
    roleId: user?.roleId || 1,
    status: user?.status || USER_STATUS.ACTIVE,
    sendWelcomeEmail: true,
    requireEmailVerification: true,
    autoActivate: false,
  }, validationRules);

  // Load roles when form opens
  useEffect(() => {
    if (open) {
      loadRoles();
      clearError();
      setFormMode(mode);
      
      // Reset form based on mode
      if (mode === 'create') {
        reset();
      } else if (mode === 'edit' && user) {
        // Pre-populate form for editing
        Object.keys(user).forEach(key => {
          if (user[key] !== undefined) {
            setValue(key, user[key]);
          }
        });
      }
    }
  }, [open, mode, user]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      reset();
      setShowPassword(false);
      setShowConfirmPassword(false);
      setExpandedSections({
        personal: true,
        contact: true,
        security: true,
        settings: false
      });
    }
  }, [open, reset]);

  const handleFormSubmit = async (formValues) => {
    try {
      let result;
      
      if (formMode === 'create') {
        const userAddModel = new UserAddModel(formValues);
        result = await createUser(userAddModel.toApiData());
      } else {
        const userEditModel = new UserEditModel(formValues);
        result = await updateUser(user.userId, userEditModel.toApiData());
      }
      
      if (result.success) {
        onSuccess(result.data);
        onClose();
      }
    } catch (err) {
      console.error('User operation failed:', err);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case USER_STATUS.ACTIVE: return 'success';
      case USER_STATUS.INACTIVE: return 'warning';
      case USER_STATUS.SUSPENDED: return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case USER_STATUS.ACTIVE: return <CheckCircle />;
      case USER_STATUS.INACTIVE: return <Warning />;
      case USER_STATUS.SUSPENDED: return <Warning />;
      default: return <Info />;
    }
  };

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto' }}>
      {/* Header */}
      <Box sx={{ mb: 3, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
          <PersonAdd color="primary" />
          {title}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {formMode === 'create' 
            ? 'Fill in the details below to create a new user account'
            : 'Update the user information below'
          }
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={clearError}>
          {error}
        </Alert>
      )}

      <form onSubmit={(e) => handleSubmit(e, handleFormSubmit)}>
        <Grid container spacing={3}>
          {/* Personal Information Section */}
          <Grid item xs={12}>
            <Card>
              <CardHeader
                title={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Person color="primary" />
                    <Typography variant="h6">Personal Information</Typography>
                  </Box>
                }
                action={
                  <IconButton onClick={() => toggleSection('personal')}>
                    <ExpandMore sx={{ 
                      transform: expandedSections.personal ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.3s'
                    }} />
                  </IconButton>
                }
                sx={{ pb: 1 }}
              />
              <Collapse in={expandedSections.personal}>
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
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
                        InputProps={{
                          startAdornment: <Person color="action" sx={{ mr: 1 }} />
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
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
                    <Grid item xs={12} sm={4}>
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
                </CardContent>
              </Collapse>
            </Card>
          </Grid>

          {/* Contact Information Section */}
          <Grid item xs={12}>
            <Card>
              <CardHeader
                title={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <ContactPhone color="primary" />
                    <Typography variant="h6">Contact Information</Typography>
                  </Box>
                }
                action={
                  <IconButton onClick={() => toggleSection('contact')}>
                    <ExpandMore sx={{ 
                      transform: expandedSections.contact ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.3s'
                    }} />
                  </IconButton>
                }
                sx={{ pb: 1 }}
              />
              <Collapse in={expandedSections.contact}>
                <CardContent>
                  <Grid container spacing={2}>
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
                  </Grid>
                </CardContent>
              </Collapse>
            </Card>
          </Grid>

          {/* Advanced Settings Section */}
          <Grid item xs={12}>
            <Card>
              <CardHeader
                title={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Settings color="primary" />
                    <Typography variant="h6">Advanced Settings</Typography>
                  </Box>
                }
                action={
                  <IconButton onClick={() => toggleSection('settings')}>
                    <ExpandMore sx={{ 
                      transform: expandedSections.settings ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.3s'
                    }} />
                  </IconButton>
                }
                sx={{ pb: 1 }}
              />
              <Collapse in={expandedSections.settings}>
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={values.sendWelcomeEmail}
                            onChange={(e) => setValue('sendWelcomeEmail', e.target.checked)}
                            disabled={isSubmitting}
                          />
                        }
                        label={
                          <Box>
                            <Typography variant="body2">Send Welcome Email</Typography>
                            <Typography variant="caption" color="text.secondary">
                              Send welcome email with login instructions
                            </Typography>
                          </Box>
                        }
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={values.requireEmailVerification}
                            onChange={(e) => setValue('requireEmailVerification', e.target.checked)}
                            disabled={isSubmitting}
                          />
                        }
                        label={
                          <Box>
                            <Typography variant="body2">Require Email Verification</Typography>
                            <Typography variant="caption" color="text.secondary">
                              User must verify email before activation
                            </Typography>
                          </Box>
                        }
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={values.autoActivate}
                            onChange={(e) => setValue('autoActivate', e.target.checked)}
                            disabled={isSubmitting}
                          />
                        }
                        label={
                          <Box>
                            <Typography variant="body2">Auto Activate</Typography>
                            <Typography variant="caption" color="text.secondary">
                              Automatically activate user account
                            </Typography>
                          </Box>
                        }
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Collapse>
            </Card>
          </Grid>
        </Grid>

        {/* Security Section */}
        <Grid item xs={12} sx={{ mt: 3 }}>
          <Card>
            <CardHeader
              title={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Security color="primary" />
                  <Typography variant="h6">Security & Access</Typography>
                </Box>
              }
              action={
                <IconButton onClick={() => toggleSection('security')}>
                  <ExpandMore sx={{ 
                    transform: expandedSections.security ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s'
                  }} />
                </IconButton>
              }
              sx={{ pb: 1 }}
            />
            <Collapse in={expandedSections.security}>
              <CardContent>
                <Grid container spacing={2}>
                  {formMode === 'create' && (
                    <>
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
                            startAdornment: <Lock color="action" sx={{ mr: 1 }} />,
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
                    </>
                  )}
                  
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth error={hasError('roleId')}>
                      <InputLabel>Role</InputLabel>
                      <Select
                        name="roleId"
                        value={values.roleId}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        disabled={isSubmitting || loading}
                        label="Role"
                      >
                        {loading ? (
                          <MenuItem disabled>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <CircularProgress size={16} />
                              <Typography variant="body2">Loading roles...</Typography>
                            </Box>
                          </MenuItem>
                        ) : (roles || []).length === 0 ? (
                          <MenuItem disabled>
                            <Typography variant="body2" color="text.secondary">
                              No roles available
                            </Typography>
                          </MenuItem>
                        ) : (
                          (roles || []).map((role) => (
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
                          ))
                        )}
                      </Select>
                      {hasError('roleId') && (
                        <FormHelperText>{getFieldError('roleId')}</FormHelperText>
                      )}
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth error={hasError('status')}>
                      <InputLabel>Status</InputLabel>
                      <Select
                        name="status"
                        value={values.status}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        disabled={isSubmitting}
                        label="Status"
                      >
                        {Object.values(USER_STATUS).map((status) => (
                          <MenuItem key={status} value={status}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              {getStatusIcon(status)}
                              <Chip 
                                label={status} 
                                size="small" 
                                color={getStatusColor(status)}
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
              </CardContent>
            </Collapse>
          </Card>
        </Grid>

        {/* Form Actions */}
        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Button 
            onClick={handleClose} 
            disabled={isSubmitting}
            size="large"
          >
            Cancel
          </Button>
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            {isDirty && (
              <Button 
                onClick={() => reset()} 
                disabled={isSubmitting}
                variant="outlined"
                size="large"
              >
                Reset
              </Button>
            )}
            <Button 
              type="submit"
              variant="contained" 
              disabled={!isFormValid() || isSubmitting || isValidating}
              startIcon={isSubmitting && <CircularProgress size={20} />}
              size="large"
            >
              {isSubmitting 
                ? (formMode === 'create' ? 'Creating...' : 'Updating...') 
                : (formMode === 'create' ? 'Create User' : 'Update User')
              }
            </Button>
          </Box>
        </Box>
      </form>
    </Box>
  );
};

export default UserForm;
