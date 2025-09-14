/**
 * API Configuration for NestJS Backend
 */
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  API_PREFIX: '/api/v1',
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/login',
      GOOGLE_LOGIN: '/auth/google/login',
      FACEBOOK_LOGIN: '/auth/facebook/login',
      REFRESH_TOKEN: '/auth/refresh-token',
      FORGOT_PASSWORD: '/auth/forgot-password',
      RESET_PASSWORD: '/auth/reset-password',
      LOGOUT: '/auth/logout',
      LOGOUT_ALL: '/auth/logout-all'
    },
    USERS: {
      LIST: '/users/list',
      PROFILE: '/users/profile',
      BY_ID: (uuid) => `/users/${uuid}`,
      UPDATE: (uuid) => `/users/${uuid}`,
      DELETE: (uuid) => `/users/${uuid}`,
      CREATE: '/users/create-user',
      UPDATE_STATUS: (uuid) => `/users/${uuid}/status`,
      CHANGE_PASSWORD: '/users/change-password',
      UPLOAD_PROFILE_IMAGE: '/users/upload-profile-image'
    },
    ROLES: {
      LIST: '/roles',
      CREATE: '/roles',
      DELETE: (id) => `/roles/${id}`
    },
    AUDITS: {
      LIST: '/audits/list',
      DETAILS: (id) => `/audits/details/${id}`,
      BY_MODEL_ID: (id) => `/audits/model-id/${id}`,
      BY_USER: (userId) => `/audits/user/${userId}`,
      BY_MODEL: (model) => `/audits/model/${model}`
    },
    STATS: {
      USER_STATS: '/stats/users',
      DASHBOARD: '/stats/dashboard',
      SYSTEM: '/stats/system'
    }
  },
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3
};

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500
};
