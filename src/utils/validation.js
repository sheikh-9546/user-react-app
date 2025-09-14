/**
 * Validation utilities
 * Follows Single Responsibility Principle - only handles validation logic
 */

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Password strength regex
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;

// Common validation rules
export const validationRules = {
  // Email validation
  email: (value) => {
    if (!value) return 'Email is required';
    if (!EMAIL_REGEX.test(value)) return 'Please enter a valid email address';
    return '';
  },

  // Password validation
  password: (value) => {
    if (!value) return 'Password is required';
    if (value.length < 8) return 'Password must be at least 8 characters long';
    if (!PASSWORD_REGEX.test(value)) {
      return 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character';
    }
    return '';
  },

  // Confirm password validation
  confirmPassword: (value, allValues) => {
    if (!value) return 'Please confirm your password';
    if (value !== allValues.password) return 'Passwords do not match';
    return '';
  },

  // First name validation
  firstName: (value) => {
    if (!value) return 'First name is required';
    if (value.length < 2) return 'First name must be at least 2 characters long';
    if (value.length > 50) return 'First name must be less than 50 characters';
    if (!/^[a-zA-Z\s]+$/.test(value)) return 'First name can only contain letters and spaces';
    return '';
  },

  // Last name validation
  lastName: (value) => {
    if (!value) return 'Last name is required';
    if (value.length < 2) return 'Last name must be at least 2 characters long';
    if (value.length > 50) return 'Last name must be less than 50 characters';
    if (!/^[a-zA-Z\s]+$/.test(value)) return 'Last name can only contain letters and spaces';
    return '';
  },

  // Required field validation
  required: (value) => {
    if (!value || (typeof value === 'string' && !value.trim())) {
      return 'This field is required';
    }
    return '';
  },

  // Minimum length validation
  minLength: (min) => (value) => {
    if (!value) return 'This field is required';
    if (value.length < min) return `Must be at least ${min} characters long`;
    return '';
  },

  // Maximum length validation
  maxLength: (max) => (value) => {
    if (value && value.length > max) return `Must be less than ${max} characters`;
    return '';
  },

  // Phone number validation
  phone: (value) => {
    if (!value) return 'Phone number is required';
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (!phoneRegex.test(value.replace(/[\s\-\(\)]/g, ''))) {
      return 'Please enter a valid phone number';
    }
    return '';
  },

  // URL validation
  url: (value) => {
    if (!value) return 'URL is required';
    try {
      new URL(value);
      return '';
    } catch {
      return 'Please enter a valid URL';
    }
  },

  // Number validation
  number: (value) => {
    if (!value) return 'This field is required';
    if (isNaN(value)) return 'Please enter a valid number';
    return '';
  },

  // Positive number validation
  positiveNumber: (value) => {
    if (!value) return 'This field is required';
    if (isNaN(value)) return 'Please enter a valid number';
    if (parseFloat(value) <= 0) return 'Must be a positive number';
    return '';
  },

  // Age validation
  age: (value) => {
    if (!value) return 'Age is required';
    const age = parseInt(value);
    if (isNaN(age)) return 'Please enter a valid age';
    if (age < 13) return 'Must be at least 13 years old';
    if (age > 120) return 'Please enter a valid age';
    return '';
  }
};

// Form validation schemas
export const formSchemas = {
  // Login form validation
  login: {
    email: validationRules.email,
    password: validationRules.required
  },

  // Registration form validation
  register: {
    email: validationRules.email,
    password: validationRules.password,
    confirmPassword: validationRules.confirmPassword,
    firstName: validationRules.firstName,
    lastName: validationRules.lastName
  },

  // User profile validation
  profile: {
    firstName: validationRules.firstName,
    lastName: validationRules.lastName,
    email: validationRules.email
  },

  // User creation validation (admin)
  createUser: {
    email: validationRules.email,
    password: validationRules.password,
    firstName: validationRules.firstName,
    lastName: validationRules.lastName
  },

  // User update validation (admin)
  updateUser: {
    firstName: validationRules.firstName,
    lastName: validationRules.lastName,
    email: validationRules.email
  }
};

// Utility functions
export const validationUtils = {
  // Validate entire form
  validateForm: (values, schema) => {
    const errors = {};
    let isValid = true;

    Object.keys(schema).forEach(field => {
      const rule = schema[field];
      const error = rule(values[field], values);
      
      if (error) {
        errors[field] = error;
        isValid = false;
      }
    });

    return { errors, isValid };
  },

  // Check if field has error
  hasError: (errors, field) => {
    return !!(errors[field] && errors[field].length > 0);
  },

  // Get field error message
  getError: (errors, field) => {
    return errors[field] || '';
  },

  // Check if form is valid
  isFormValid: (errors) => {
    return Object.keys(errors).every(field => !errors[field]);
  },

  // Sanitize input
  sanitize: (value) => {
    if (typeof value !== 'string') return value;
    return value.trim();
  },

  // Validate email format
  isValidEmail: (email) => {
    return EMAIL_REGEX.test(email);
  },

  // Validate password strength
  getPasswordStrength: (password) => {
    if (!password) return { score: 0, label: 'Very Weak' };
    
    let score = 0;
    if (password.length >= 8) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[@$!%*?&]/.test(password)) score++;
    
    const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
    return { score, label: labels[score] };
  }
};
