import { useState, useCallback, useRef } from 'react';

/**
 * Custom hook for form validation and state management
 * Industry standard implementation with debouncing and async validation
 */
export const useFormValidation = (initialValues = {}, validationRules = {}) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  
  const debounceTimeoutRef = useRef(null);
  const validationCacheRef = useRef({});

  /**
   * Update form values
   */
  const setValue = useCallback((name, value) => {
    setValues(prev => {
      const newValues = { ...prev, [name]: value };
      setIsDirty(true);
      return newValues;
    });
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  }, [errors]);

  /**
   * Update multiple form values
   */
  const setMultipleValues = useCallback((newValues) => {
    setValues(prev => {
      const updated = { ...prev, ...newValues };
      setIsDirty(true);
      return updated;
    });
  }, []);

  /**
   * Handle input change
   */
  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    const inputValue = type === 'checkbox' ? checked : value;
    setValue(name, inputValue);
  }, [setValue]);

  /**
   * Handle blur event
   */
  const handleBlur = useCallback((e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    
    // Validate field on blur
    validateField(name, values[name]);
  }, [values]);

  /**
   * Validate single field
   */
  const validateField = useCallback(async (name, value) => {
    const rule = validationRules[name];
    if (!rule) return;

    // Check cache first
    const cacheKey = `${name}_${value}`;
    if (validationCacheRef.current[cacheKey]) {
      setErrors(prev => ({
        ...prev,
        [name]: validationCacheRef.current[cacheKey]
      }));
      return;
    }

    setIsValidating(true);

    try {
      const error = await validateFieldValue(name, value, rule);
      
      // Cache result
      validationCacheRef.current[cacheKey] = error;
      
      setErrors(prev => ({
        ...prev,
        [name]: error
      }));
    } catch (err) {
      console.error(`Validation error for field ${name}:`, err);
    } finally {
      setIsValidating(false);
    }
  }, [validationRules]);

  /**
   * Validate field value based on rules
   */
  const validateFieldValue = async (name, value, rule) => {
    // Required validation
    if (rule.required && (!value || (typeof value === 'string' && !value.trim()))) {
      return rule.requiredMessage || `${name} is required`;
    }

    // Skip other validations if value is empty and not required
    if (!value || (typeof value === 'string' && !value.trim())) {
      return null;
    }

    // Length validations
    if (rule.minLength && value.length < rule.minLength) {
      return rule.minLengthMessage || `${name} must be at least ${rule.minLength} characters`;
    }

    if (rule.maxLength && value.length > rule.maxLength) {
      return rule.maxLengthMessage || `${name} must be no more than ${rule.maxLength} characters`;
    }

    // Pattern validation
    if (rule.pattern && !rule.pattern.test(value)) {
      return rule.patternMessage || rule.message || `${name} format is invalid`;
    }

    // Custom validation function
    if (rule.validate && typeof rule.validate === 'function') {
      try {
        const result = await rule.validate(value, values);
        if (result !== true) {
          return result;
        }
      } catch (err) {
        return err.message || `${name} validation failed`;
      }
    }

    // Async validation
    if (rule.asyncValidate && typeof rule.asyncValidate === 'function') {
      try {
        const result = await rule.asyncValidate(value, values);
        if (result !== true) {
          return result;
        }
      } catch (err) {
        return err.message || `${name} validation failed`;
      }
    }

    return null;
  };

  /**
   * Validate all fields
   */
  const validateAll = useCallback(async () => {
    setIsValidating(true);
    const newErrors = {};

    try {
      const validationPromises = Object.keys(validationRules).map(async (name) => {
        const rule = validationRules[name];
        const value = values[name];
        const error = await validateFieldValue(name, value, rule);
        if (error) {
          newErrors[name] = error;
        }
      });

      await Promise.all(validationPromises);
      
      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    } catch (err) {
      console.error('Validation error:', err);
      return false;
    } finally {
      setIsValidating(false);
    }
  }, [values, validationRules]);

  /**
   * Debounced validation
   */
  const debouncedValidate = useCallback((name, value) => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(() => {
      validateField(name, value);
    }, 300);
  }, [validateField]);

  /**
   * Handle form submission
   */
  const handleSubmit = useCallback(async (onSubmit) => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setTouched({}); // Mark all fields as touched

    try {
      const isValid = await validateAll();
      if (isValid && onSubmit) {
        await onSubmit(values);
      }
    } catch (err) {
      console.error('Form submission error:', err);
    } finally {
      setIsSubmitting(false);
    }
  }, [isSubmitting, validateAll, values]);

  /**
   * Reset form
   */
  const reset = useCallback((newValues = {}) => {
    setValues(newValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
    setIsValidating(false);
    setIsDirty(false);
    validationCacheRef.current = {};
  }, []);

  /**
   * Set field error
   */
  const setFieldError = useCallback((name, error) => {
    setErrors(prev => ({
      ...prev,
      [name]: error
    }));
  }, []);

  /**
   * Clear field error
   */
  const clearFieldError = useCallback((name) => {
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[name];
      return newErrors;
    });
  }, []);

  /**
   * Check if field has error
   */
  const hasError = useCallback((name) => {
    return !!(errors[name] && touched[name]);
  }, [errors, touched]);

  /**
   * Get field error
   */
  const getFieldError = useCallback((name) => {
    return hasError(name) ? errors[name] : null;
  }, [hasError, errors]);

  /**
   * Check if form is valid
   */
  const isFormValid = useCallback(() => {
    return Object.keys(errors).length === 0 && Object.keys(touched).length > 0;
  }, [errors, touched]);

  /**
   * Check if field is touched
   */
  const isFieldTouched = useCallback((name) => {
    return !!touched[name];
  }, [touched]);

  /**
   * Get form state
   */
  const getFormState = useCallback(() => {
    return {
      values,
      errors,
      touched,
      isSubmitting,
      isValidating,
      isDirty,
      isValid: isFormValid()
    };
  }, [values, errors, touched, isSubmitting, isValidating, isDirty, isFormValid]);

  return {
    // State
    values,
    errors,
    touched,
    isSubmitting,
    isValidating,
    isDirty,
    
    // Actions
    setValue,
    setMultipleValues,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    
    // Validation
    validateField,
    validateAll,
    debouncedValidate,
    
    // Error handling
    setFieldError,
    clearFieldError,
    hasError,
    getFieldError,
    
    // State checks
    isFormValid,
    isFieldTouched,
    getFormState
  };
};

export default useFormValidation;
