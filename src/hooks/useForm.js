import { useState, useCallback } from 'react';

/**
 * Custom hook for form management
 * Follows Single Responsibility Principle - only handles form state and validation
 */
export function useForm(initialValues = {}, validationRules = {}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Update field value
  const setValue = useCallback((name, value) => {
    setValues(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }, [errors]);

  // Update multiple values
  const setMultipleValues = useCallback((newValues) => {
    setValues(prev => ({ ...prev, ...newValues }));
  }, []);

  // Handle input change
  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;
    setValue(name, fieldValue);
  }, [setValue]);

  // Handle blur event
  const handleBlur = useCallback((e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, values[name]);
  }, [values]);

  // Validate single field
  const validateField = useCallback((name, value) => {
    const rule = validationRules[name];
    if (!rule) return true;

    const error = rule(value, values);
    setErrors(prev => ({ ...prev, [name]: error }));
    return !error;
  }, [validationRules, values]);

  // Validate all fields
  const validate = useCallback(() => {
    const newErrors = {};
    let isValid = true;

    Object.keys(validationRules).forEach(name => {
      const rule = validationRules[name];
      const value = values[name];
      const error = rule(value, values);
      
      if (error) {
        newErrors[name] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    setTouched(Object.keys(validationRules).reduce((acc, key) => ({ ...acc, [key]: true }), {}));
    
    return isValid;
  }, [validationRules, values]);

  // Reset form
  const reset = useCallback((newValues = initialValues) => {
    setValues(newValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  // Set field as touched
  const setFieldTouched = useCallback((name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
  }, []);

  // Get field error
  const getFieldError = useCallback((name) => {
    return touched[name] ? errors[name] : '';
  }, [errors, touched]);

  // Check if field has error
  const hasFieldError = useCallback((name) => {
    return !!(touched[name] && errors[name]);
  }, [errors, touched]);

  // Check if form is valid
  const isValid = useCallback(() => {
    return Object.keys(validationRules).every(name => !errors[name]);
  }, [errors, validationRules]);

  return {
    values,
    errors,
    touched,
    setValue,
    setValues: setMultipleValues,
    handleChange,
    handleBlur,
    validate,
    validateField,
    reset,
    setFieldTouched,
    getFieldError,
    hasFieldError,
    isValid: isValid()
  };
}
