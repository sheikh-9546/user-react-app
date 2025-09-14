/**
 * User Model - Industry Standard Implementation
 * Handles user data validation, transformation, and business logic
 */

// User status constants
export const USER_STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  SUSPENDED: 'SUSPENDED',
  PENDING: 'PENDING',
  DELETED: 'DELETED'
};

// User role constants
export const USER_ROLES = {
  ADMIN: 'ADMIN',
  USER: 'USER',
  MODERATOR: 'MODERATOR',
  MANAGER: 'MANAGER'
};

// Country codes with validation
export const COUNTRY_CODES = [
  { code: '+1', country: 'US/Canada', flag: '🇺🇸' },
  { code: '+44', country: 'United Kingdom', flag: '🇬🇧' },
  { code: '+91', country: 'India', flag: '🇮🇳' },
  { code: '+86', country: 'China', flag: '🇨🇳' },
  { code: '+81', country: 'Japan', flag: '🇯🇵' },
  { code: '+49', country: 'Germany', flag: '🇩🇪' },
  { code: '+33', country: 'France', flag: '🇫🇷' },
  { code: '+39', country: 'Italy', flag: '🇮🇹' },
  { code: '+34', country: 'Spain', flag: '🇪🇸' },
  { code: '+61', country: 'Australia', flag: '🇦🇺' },
  { code: '+55', country: 'Brazil', flag: '🇧🇷' },
  { code: '+7', country: 'Russia', flag: '🇷🇺' }
];

// Validation rules
export const VALIDATION_RULES = {
  firstName: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s'-]+$/,
    message: 'First name must be 2-50 characters and contain only letters, spaces, hyphens, and apostrophes'
  },
  lastName: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s'-]+$/,
    message: 'Last name must be 2-50 characters and contain only letters, spaces, hyphens, and apostrophes'
  },
  email: {
    required: true,
    pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    message: 'Please enter a valid email address'
  },
  phoneNumber: {
    required: true,
    pattern: /^[0-9]{7,15}$/,
    message: 'Phone number must be 7-15 digits'
  },
  password: {
    required: true,
    minLength: 8,
    maxLength: 128,
    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
    message: 'Password must be 8-128 characters with at least one uppercase letter, one lowercase letter, one number, and one special character'
  },
  countryCode: {
    required: true,
    pattern: /^\+\d{1,4}$/,
    message: 'Please select a valid country code'
  }
};

/**
 * User Model Class
 */
export class UserModel {
  constructor(data = {}) {
    this.id = data.id || null;
    this.userId = data.userId || data.id || null;
    this.firstName = data.firstName || '';
    this.lastName = data.lastName || '';
    this.email = data.email || '';
    this.countryCode = data.countryCode || '+1';
    this.phoneNumber = data.phoneNumber || '';
    this.status = data.status || USER_STATUS.ACTIVE;
    this.roleId = data.roleId || 1;
    this.role = data.role || null;
    this.createdAt = data.createdAt || null;
    this.updatedAt = data.updatedAt || null;
    this.lastLoginAt = data.lastLoginAt || null;
    this.isEmailVerified = data.isEmailVerified || false;
    this.isPhoneVerified = data.isPhoneVerified || false;
    this.profilePicture = data.profilePicture || null;
    this.timezone = data.timezone || 'UTC';
    this.language = data.language || 'en';
  }

  /**
   * Get full name
   */
  get fullName() {
    return `${this.firstName} ${this.lastName}`.trim();
  }

  /**
   * Get display name (first name + last initial)
   */
  get displayName() {
    if (!this.lastName) return this.firstName;
    return `${this.firstName} ${this.lastName.charAt(0).toUpperCase()}.`;
  }

  /**
   * Get full phone number
   */
  get fullPhoneNumber() {
    return `${this.countryCode} ${this.phoneNumber}`;
  }

  /**
   * Get initials for avatar
   */
  get initials() {
    const first = this.firstName?.charAt(0)?.toUpperCase() || '';
    const last = this.lastName?.charAt(0)?.toUpperCase() || '';
    return first + last;
  }

  /**
   * Check if user is active
   */
  get isActive() {
    return this.status === USER_STATUS.ACTIVE;
  }

  /**
   * Check if user is admin
   */
  get isAdmin() {
    return this.role === USER_ROLES.ADMIN || this.roleId === 1;
  }

  /**
   * Validate user data
   */
  validate() {
    const errors = {};

    // Validate firstName
    if (VALIDATION_RULES.firstName.required && !this.firstName.trim()) {
      errors.firstName = 'First name is required';
    } else if (this.firstName && this.firstName.length < VALIDATION_RULES.firstName.minLength) {
      errors.firstName = `First name must be at least ${VALIDATION_RULES.firstName.minLength} characters`;
    } else if (this.firstName && this.firstName.length > VALIDATION_RULES.firstName.maxLength) {
      errors.firstName = `First name must be no more than ${VALIDATION_RULES.firstName.maxLength} characters`;
    } else if (this.firstName && !VALIDATION_RULES.firstName.pattern.test(this.firstName)) {
      errors.firstName = VALIDATION_RULES.firstName.message;
    }

    // Validate lastName
    if (VALIDATION_RULES.lastName.required && !this.lastName.trim()) {
      errors.lastName = 'Last name is required';
    } else if (this.lastName && this.lastName.length < VALIDATION_RULES.lastName.minLength) {
      errors.lastName = `Last name must be at least ${VALIDATION_RULES.lastName.minLength} characters`;
    } else if (this.lastName && this.lastName.length > VALIDATION_RULES.lastName.maxLength) {
      errors.lastName = `Last name must be no more than ${VALIDATION_RULES.lastName.maxLength} characters`;
    } else if (this.lastName && !VALIDATION_RULES.lastName.pattern.test(this.lastName)) {
      errors.lastName = VALIDATION_RULES.lastName.message;
    }

    // Validate email
    if (VALIDATION_RULES.email.required && !this.email.trim()) {
      errors.email = 'Email is required';
    } else if (this.email && !VALIDATION_RULES.email.pattern.test(this.email)) {
      errors.email = VALIDATION_RULES.email.message;
    }

    // Validate phoneNumber
    if (VALIDATION_RULES.phoneNumber.required && !this.phoneNumber.trim()) {
      errors.phoneNumber = 'Phone number is required';
    } else if (this.phoneNumber && !VALIDATION_RULES.phoneNumber.pattern.test(this.phoneNumber)) {
      errors.phoneNumber = VALIDATION_RULES.phoneNumber.message;
    }

    // Validate countryCode
    if (VALIDATION_RULES.countryCode.required && !this.countryCode) {
      errors.countryCode = 'Country code is required';
    } else if (this.countryCode && !VALIDATION_RULES.countryCode.pattern.test(this.countryCode)) {
      errors.countryCode = VALIDATION_RULES.countryCode.message;
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Validate password
   */
  validatePassword(password) {
    const errors = {};

    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < VALIDATION_RULES.password.minLength) {
      errors.password = `Password must be at least ${VALIDATION_RULES.password.minLength} characters`;
    } else if (password.length > VALIDATION_RULES.password.maxLength) {
      errors.password = `Password must be no more than ${VALIDATION_RULES.password.maxLength} characters`;
    } else if (!VALIDATION_RULES.password.pattern.test(password)) {
      errors.password = VALIDATION_RULES.password.message;
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Sanitize user data for API
   */
  toApiData() {
    return {
      firstName: this.firstName.trim(),
      lastName: this.lastName.trim(),
      email: this.email.trim().toLowerCase(),
      countryCode: this.countryCode,
      phoneNumber: this.phoneNumber.trim(),
      status: this.status,
      roleId: this.roleId
    };
  }

  /**
   * Create user from API response
   */
  static fromApiResponse(apiData) {
    return new UserModel(apiData);
  }

  /**
   * Clone user model
   */
  clone() {
    return new UserModel({ ...this });
  }

  /**
   * Update user data
   */
  update(data) {
    Object.keys(data).forEach(key => {
      if (this.hasOwnProperty(key)) {
        this[key] = data[key];
      }
    });
    return this;
  }

  /**
   * Get user summary for display
   */
  getSummary() {
    return {
      id: this.userId || this.id,
      name: this.fullName,
      email: this.email,
      phone: this.fullPhoneNumber,
      status: this.status,
      role: this.role,
      lastLogin: this.lastLoginAt,
      isActive: this.isActive
    };
  }
}

/**
 * User Create Model
 */
export class UserCreateModel extends UserModel {
  constructor(data = {}) {
    super(data);
    this.password = data.password || '';
    this.confirmPassword = data.confirmPassword || '';
  }

  /**
   * Validate create user data
   */
  validate() {
    const baseValidation = super.validate();
    const passwordValidation = this.validatePassword(this.password);
    
    const errors = {
      ...baseValidation.errors,
      ...passwordValidation.errors
    };

    // Validate password confirmation
    if (this.password && this.confirmPassword && this.password !== this.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Get API data for user creation
   */
  toApiData() {
    return {
      ...super.toApiData(),
      password: this.password
    };
  }
}

/**
 * User Update Model
 */
export class UserUpdateModel extends UserModel {
  constructor(data = {}) {
    super(data);
    this.excludeFields = ['password', 'confirmPassword', 'createdAt', 'updatedAt'];
  }

  /**
   * Validate update user data (password optional)
   */
  validate(includePassword = false) {
    const baseValidation = super.validate();
    const errors = { ...baseValidation.errors };

    // Only validate password if it's being updated
    if (includePassword && this.password) {
      const passwordValidation = this.validatePassword(this.password);
      Object.assign(errors, passwordValidation.errors);
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Get API data for user update
   */
  toApiData() {
    const data = super.toApiData();
    
    // Remove undefined/null values
    Object.keys(data).forEach(key => {
      if (data[key] === undefined || data[key] === null) {
        delete data[key];
      }
    });

    return data;
  }
}

/**
 * User Status Update Model
 */
export class UserStatusUpdateModel {
  constructor(data = {}) {
    this.userId = data.userId || data.id || null;
    this.status = data.status || USER_STATUS.ACTIVE;
    this.reason = data.reason || '';
    this.updatedBy = data.updatedBy || null;
    this.notes = data.notes || '';
  }

  /**
   * Validate status update
   */
  validate() {
    const errors = {};

    if (!this.userId) {
      errors.userId = 'User ID is required';
    }

    if (!Object.values(USER_STATUS).includes(this.status)) {
      errors.status = 'Invalid status value';
    }

    if (this.reason && this.reason.length > 500) {
      errors.reason = 'Reason must be less than 500 characters';
    }

    if (this.notes && this.notes.length > 1000) {
      errors.notes = 'Notes must be less than 1000 characters';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Get API data for status update
   */
  toApiData() {
    return {
      status: this.status,
      reason: this.reason,
      notes: this.notes
    };
  }

  /**
   * Get status display info
   */
  getStatusInfo() {
    const statusInfo = {
      [USER_STATUS.ACTIVE]: { color: 'success', label: 'Active', icon: '✓' },
      [USER_STATUS.INACTIVE]: { color: 'warning', label: 'Inactive', icon: '⏸' },
      [USER_STATUS.SUSPENDED]: { color: 'error', label: 'Suspended', icon: '⛔' },
      [USER_STATUS.PENDING]: { color: 'info', label: 'Pending', icon: '⏳' },
      [USER_STATUS.DELETED]: { color: 'default', label: 'Deleted', icon: '🗑' }
    };

    return statusInfo[this.status] || statusInfo[USER_STATUS.ACTIVE];
  }
}

/**
 * User Edit Model - For editing existing users
 */
export class UserEditModel extends UserModel {
  constructor(data = {}) {
    super(data);
    this.originalData = { ...data };
    this.changedFields = [];
  }

  /**
   * Track field changes
   */
  updateField(field, value) {
    const oldValue = this[field];
    this[field] = value;
    
    if (oldValue !== value) {
      if (!this.changedFields.includes(field)) {
        this.changedFields.push(field);
      }
    } else {
      this.changedFields = this.changedFields.filter(f => f !== field);
    }
  }

  /**
   * Get only changed fields for API
   */
  getChangedFields() {
    const changes = {};
    this.changedFields.forEach(field => {
      changes[field] = this[field];
    });
    return changes;
  }

  /**
   * Check if user has changes
   */
  hasChanges() {
    return this.changedFields.length > 0;
  }

  /**
   * Reset to original data
   */
  reset() {
    Object.keys(this.originalData).forEach(key => {
      this[key] = this.originalData[key];
    });
    this.changedFields = [];
  }

  /**
   * Validate only changed fields
   */
  validateChanges() {
    const errors = {};
    
    this.changedFields.forEach(field => {
      if (field === 'firstName' && !this.firstName.trim()) {
        errors.firstName = 'First name is required';
      } else if (field === 'lastName' && !this.lastName.trim()) {
        errors.lastName = 'Last name is required';
      } else if (field === 'email' && this.email && !VALIDATION_RULES.email.pattern.test(this.email)) {
        errors.email = VALIDATION_RULES.email.message;
      } else if (field === 'phoneNumber' && this.phoneNumber && !VALIDATION_RULES.phoneNumber.pattern.test(this.phoneNumber)) {
        errors.phoneNumber = VALIDATION_RULES.phoneNumber.message;
      } else if (field === 'countryCode' && this.countryCode && !VALIDATION_RULES.countryCode.pattern.test(this.countryCode)) {
        errors.countryCode = VALIDATION_RULES.countryCode.message;
      }
    });

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Get API data for user edit (only changed fields)
   */
  toApiData() {
    const changes = this.getChangedFields();
    return {
      ...changes,
      firstName: changes.firstName?.trim(),
      lastName: changes.lastName?.trim(),
      email: changes.email?.trim().toLowerCase()
    };
  }
}

/**
 * User Add Model - For adding new users (with additional validation)
 */
export class UserAddModel extends UserCreateModel {
  constructor(data = {}) {
    super(data);
    this.sendWelcomeEmail = data.sendWelcomeEmail !== false; // Default to true
    this.requireEmailVerification = data.requireEmailVerification !== false; // Default to true
    this.autoActivate = data.autoActivate || false;
  }

  /**
   * Validate user addition with additional checks
   */
  validate() {
    const baseValidation = super.validate();
    const errors = { ...baseValidation.errors };

    // Additional validation for user addition
    if (this.email && this.email.includes('+')) {
      errors.email = 'Email addresses with plus signs are not allowed';
    }

    // Check for common test emails
    const testEmails = ['test@test.com', 'admin@admin.com', 'user@user.com'];
    if (this.email && testEmails.includes(this.email.toLowerCase())) {
      errors.email = 'Please use a valid email address';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Get API data for user addition
   */
  toApiData() {
    return {
      ...super.toApiData(),
      sendWelcomeEmail: this.sendWelcomeEmail,
      requireEmailVerification: this.requireEmailVerification,
      autoActivate: this.autoActivate
    };
  }

  /**
   * Get user addition summary
   */
  getAdditionSummary() {
    return {
      name: this.fullName,
      email: this.email,
      phone: this.fullPhoneNumber,
      role: this.role,
      status: this.status,
      sendWelcomeEmail: this.sendWelcomeEmail,
      requireEmailVerification: this.requireEmailVerification,
      autoActivate: this.autoActivate
    };
  }
}

/**
 * User Change Password Model
 */
export class UserChangePasswordModel {
  constructor(data = {}) {
    this.userId = data.userId || data.id || null;
    this.currentPassword = data.currentPassword || '';
    this.newPassword = data.newPassword || '';
    this.confirmPassword = data.confirmPassword || '';
  }

  /**
   * Validate password change
   */
  validate() {
    const errors = {};

    if (!this.userId) {
      errors.userId = 'User ID is required';
    }

    if (!this.currentPassword) {
      errors.currentPassword = 'Current password is required';
    }

    if (!this.newPassword) {
      errors.newPassword = 'New password is required';
    } else {
      const passwordValidation = this.validatePassword(this.newPassword);
      if (!passwordValidation.isValid) {
        Object.assign(errors, passwordValidation.errors);
      }
    }

    if (!this.confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password';
    } else if (this.newPassword && this.confirmPassword && this.newPassword !== this.confirmPassword) {
      errors.confirmPassword = 'New passwords do not match';
    }

    // Check if new password is different from current
    if (this.currentPassword && this.newPassword && this.currentPassword === this.newPassword) {
      errors.newPassword = 'New password must be different from current password';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Validate password strength
   */
  validatePassword(password) {
    const errors = {};

    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < VALIDATION_RULES.password.minLength) {
      errors.password = `Password must be at least ${VALIDATION_RULES.password.minLength} characters`;
    } else if (password.length > VALIDATION_RULES.password.maxLength) {
      errors.password = `Password must be no more than ${VALIDATION_RULES.password.maxLength} characters`;
    } else if (!VALIDATION_RULES.password.pattern.test(password)) {
      errors.password = VALIDATION_RULES.password.message;
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Get API data for password change
   */
  toApiData() {
    return {
      currentPassword: this.currentPassword,
      newPassword: this.newPassword
    };
  }

  /**
   * Get password change summary
   */
  getSummary() {
    return {
      userId: this.userId,
      hasCurrentPassword: !!this.currentPassword,
      hasNewPassword: !!this.newPassword,
      passwordsMatch: this.newPassword === this.confirmPassword,
      isDifferentFromCurrent: this.currentPassword !== this.newPassword
    };
  }
}

/**
 * User Bulk Update Model - For bulk operations
 */
export class UserBulkUpdateModel {
  constructor(data = {}) {
    this.userIds = data.userIds || [];
    this.operation = data.operation || 'status'; // 'status', 'role', 'delete'
    this.status = data.status || null;
    this.roleId = data.roleId || null;
    this.reason = data.reason || '';
    this.notes = data.notes || '';
  }

  /**
   * Validate bulk update
   */
  validate() {
    const errors = {};

    if (!this.userIds || this.userIds.length === 0) {
      errors.userIds = 'At least one user must be selected';
    }

    if (this.userIds && this.userIds.length > 100) {
      errors.userIds = 'Cannot update more than 100 users at once';
    }

    if (this.operation === 'status' && !this.status) {
      errors.status = 'Status is required for status updates';
    }

    if (this.operation === 'role' && !this.roleId) {
      errors.roleId = 'Role ID is required for role updates';
    }

    if (this.reason && this.reason.length > 500) {
      errors.reason = 'Reason must be less than 500 characters';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Get API data for bulk update
   */
  toApiData() {
    const data = {
      userIds: this.userIds,
      operation: this.operation,
      reason: this.reason,
      notes: this.notes
    };

    if (this.operation === 'status') {
      data.status = this.status;
    } else if (this.operation === 'role') {
      data.roleId = this.roleId;
    }

    return data;
  }
}

export default UserModel;
