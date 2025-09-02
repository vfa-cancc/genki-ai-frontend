// New API response interfaces based on actual server response

// Auth object from login response
export interface Auth {
  accessToken: string;
  refreshToken: string;
  expired: string; // ISO date string: "2025-07-02T07:30:12.766Z"
  tokenType: string; // "Bearer"
}

// User object from login response
export interface User {
  userId: string;
  email: string;
  name: string;
}

// Error object from API response
export interface ApiError {
  code: string;
  message: string;
}

// Unified login API response structure
export interface LoginApiResponse {
  data: {
    login: {
      data: {
        auth: Auth;
        user: User;
      };
    };
  }
}

// Combined auth and user data for store (internal use)
export interface UserAuth {
  auth: Auth;
  user: User;
}

// Store state interface
export interface AuthState {
  currentUser: UserAuth;
  isLoading: boolean;
  loginError: string;
}
