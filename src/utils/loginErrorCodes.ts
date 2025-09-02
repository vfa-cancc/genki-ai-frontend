// Login error codes constants
export const LOGIN_ERROR_CODES = {
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  GRAPHQL_VALIDATION_FAILED: 'GRAPHQL_VALIDATION_FAILED',
  BAD_USER_INPUT: 'BAD_USER_INPUT',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  WRONG_PASSWORD: 'WRONG_PASSWORD',
  TENANT_INACTIVE: 'TENANT_INACTIVE',
  USER_INACTIVE: 'USER_INACTIVE',
  TENANT_OWNER_INACTIVE: 'TENANT_OWNER_INACTIVE',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
} as const;

// Error message keys for i18n
export const LOGIN_ERROR_MESSAGE_KEYS = {
  [LOGIN_ERROR_CODES.INVALID_CREDENTIALS]: 'auth.error.invalidCredentials',
  [LOGIN_ERROR_CODES.GRAPHQL_VALIDATION_FAILED]:
    'auth.error.graphqlValidationFailed',
  [LOGIN_ERROR_CODES.BAD_USER_INPUT]: 'auth.error.badUserInput',
  [LOGIN_ERROR_CODES.USER_NOT_FOUND]: 'auth.error.userNotFound',
  [LOGIN_ERROR_CODES.WRONG_PASSWORD]: 'auth.error.wrongPassword',
  [LOGIN_ERROR_CODES.TENANT_INACTIVE]: 'auth.error.tenantInactive',
  [LOGIN_ERROR_CODES.USER_INACTIVE]: 'auth.error.userInactive',
  [LOGIN_ERROR_CODES.TENANT_OWNER_INACTIVE]: 'auth.error.tenantOwnerInactive',
  [LOGIN_ERROR_CODES.INTERNAL_SERVER_ERROR]: 'auth.error.internalServerError',
  [LOGIN_ERROR_CODES.NETWORK_ERROR]: 'auth.error.networkError',
} as const;

// Function to get i18n key for error code
export const getLoginErrorMessage = (errorCode: string): string => {
  return LOGIN_ERROR_MESSAGE_KEYS[errorCode] || 'auth.error.unknown';
};
