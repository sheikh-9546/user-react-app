// User Types and Interfaces
export const UserRole = {
  ADMIN: 'admin',
  USER: 'user',
  MODERATOR: 'moderator'
};

export const UserStatus = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  PENDING: 'pending',
  SUSPENDED: 'suspended'
};

export const AuthStatus = {
  AUTHENTICATED: 'authenticated',
  UNAUTHENTICATED: 'unauthenticated',
  LOADING: 'loading'
};

// User Entity
export class User {
  constructor(data = {}) {
    this.id = data.id || null;
    this.email = data.email || '';
    this.firstName = data.firstName || '';
    this.lastName = data.lastName || '';
    this.role = data.role || UserRole.USER;
    this.status = data.status || UserStatus.ACTIVE;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
    this.lastLoginAt = data.lastLoginAt || null;
  }

  get fullName() {
    return `${this.firstName} ${this.lastName}`.trim();
  }

  get isActive() {
    return this.status === UserStatus.ACTIVE;
  }

  get isAdmin() {
    return this.role === UserRole.ADMIN;
  }

  toJSON() {
    return {
      id: this.id,
      email: this.email,
      firstName: this.firstName,
      lastName: this.lastName,
      role: this.role,
      status: this.status,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      lastLoginAt: this.lastLoginAt
    };
  }
}

// Authentication DTOs
export class LoginRequest {
  constructor(email, password) {
    this.email = email;
    this.password = password;
  }
}

export class RegisterRequest {
  constructor(email, password, firstName, lastName) {
    this.email = email;
    this.password = password;
    this.firstName = firstName;
    this.lastName = lastName;
  }
}

export class AuthResponse {
  constructor(user, token) {
    this.user = user;
    this.token = token;
    this.expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 hours
  }
}

// API Response Types
export class ApiResponse {
  constructor(success, data, message, errors = []) {
    this.success = success;
    this.data = data;
    this.message = message;
    this.errors = errors;
    this.timestamp = new Date().toISOString();
  }

  static success(data, message = 'Success') {
    return new ApiResponse(true, data, message);
  }

  static error(message, errors = []) {
    return new ApiResponse(false, null, message, errors);
  }
}

// Validation Error Types
export class ValidationError {
  constructor(field, message) {
    this.field = field;
    this.message = message;
  }
}
