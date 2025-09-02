import { defineStore } from 'pinia';
import { useStorage } from 'vue3-storage';

import { useMutation } from 'villus';
import { Auth, AuthState, User } from '../../model/auth/auth';
import { mutationLoginUser } from '../../pages/auth/graphql/mutationLoginUser';
import { mutationLogoutUser } from '../../pages/auth/graphql/mutationLogoutUser';
import { mutationRefreshToken } from '../../pages/auth/graphql/mutationRefreshToken';
import { getLoginErrorMessage } from '../../utils/loginErrorCodes';

// Types for GraphQL error handling
interface GraphQLOriginalError extends Error {
  code?: string;
}

interface GraphQLError {
  originalError?: GraphQLOriginalError;
  message: string;
}

interface VillusError {
  graphqlErrors?: GraphQLError[];
  message?: string;
}

interface LoginResponseData {
  login?: {
    data?: {
      auth: Auth;
      user: User;
    };
  };
}

export const authStore = defineStore('authStore', {
  state: () => <AuthState>(<unknown>{
      currentUser: {
        auth: { accessToken: '', expired: '', refreshToken: '', tokenType: '' },
        user: {
          userId: '',
          email: '',
          name: '',
        },
      },
      // Login state management
      isLoading: false,
      loginError: '',
    }),

  getters: {
    //rest api
    isAuthenticated: (state) => !!state?.currentUser?.user?.name,

    getAccessToken(state) {
      return state.currentUser?.auth?.accessToken ?? '';
    },

    getUserName(state) {
      return state.currentUser?.user?.name ?? '';
    },

    getCurrentUserStore(state) {
      return state.currentUser;
    },

    getCurrentUser(state) {
      if (
        !state?.currentUser?.user?.userId ||
        state.currentUser?.user?.userId === ''
      ) {
        const storageLocal = useStorage();
        const storageCurrentUser = storageLocal.getStorageSync('currentUser');
        if (
          storageCurrentUser &&
          storageCurrentUser !== null &&
          storageCurrentUser.auth &&
          storageCurrentUser.user
        ) {
          state.currentUser.auth = storageCurrentUser.auth;
          state.currentUser.user = storageCurrentUser.user;
        }
      }
      return state.currentUser;
    },

    // Login state getters
    getIsLoading(state) {
      return state.isLoading;
    },

    getLoginError(state) {
      return state.loginError;
    },
  },

  actions: {
    /**
     * Main login function - orchestrates the login process
     */
    async handelLogin({
      email,
      password,
    }: {
      email: string;
      password: string;
    }) {
      // Set loading state
      this.isLoading = true;
      this.loginError = ''; // Clear previous error

      try {
        const { execute } = useMutation(mutationLoginUser);
        const variables = {
          params: {
            email: email,
            password: password,
          },
        };
        const { data, error } = await execute(variables);
        // Handle errors first
        if (error) {
          return this.handleLoginError(error);
        }
        // Handle success
        return await this.handleLoginSuccess(data);
      } catch (error: unknown) {
        this.loginError = getLoginErrorMessage('NETWORK_ERROR'); // Store i18n key
        return { statusCode: 500, error: 'Network error' };
      } finally {
        this.isLoading = false;
      }
    },
    /**
     * Handle login errors and extract error codes
     */
    handleLoginError(error: VillusError): {
      statusCode: number;
      error: string;
    } {
      if (error.graphqlErrors && error.graphqlErrors.length > 0) {
        const graphqlError = error.graphqlErrors[0];
        let errorCode = 'INVALID_CREDENTIALS';

        // Extract error code from originalError
        const originalError = graphqlError.originalError as Error & {
          code?: string;
        };
        if (originalError && originalError.code) {
          errorCode = originalError.code;
        }

        this.loginError = getLoginErrorMessage(errorCode); // Store i18n key
        return {
          statusCode: 400,
          error: this.loginError || 'Login failed',
        };
      }

      // Fallback for other errors
      this.loginError = getLoginErrorMessage('NETWORK_ERROR'); // Store i18n key
      return { statusCode: 500, error: 'Network error' };
    },

    /**
     * Handle successful login response
     */
    async handleLoginSuccess(data: LoginResponseData): Promise<{
      statusCode: number;
      data?: { auth: Auth; user: User };
      error?: string;
    }> {
      if (data?.login?.data) {
        const { auth, user } = data.login.data;
        if (auth && user) {
          this.currentUser.auth = auth;
          this.currentUser.user = user;
          this.setCurrentUser({ auth, user });
          await this.resetChatStores();
          return { statusCode: 200, data: { auth, user } };
        }
      }

      // If we get here, response format is unexpected
      this.loginError = getLoginErrorMessage('INVALID_CREDENTIALS'); // Store i18n key
      return { statusCode: 400, error: 'Invalid response format' };
    },

    /**
     * Handle refresh token API call
     */
    async handleRefreshToken(): Promise<{
      statusCode: number;
      data?: { auth: Auth; user: User };
      error?: string;
    }> {
      try {
        const storage = useStorage();
        const currentUser = storage.getStorageSync('currentUser');

        if (!currentUser?.refreshToken) {
          return { statusCode: 401, error: 'No refresh token' };
        }

        const { execute } = useMutation(mutationRefreshToken);
        const variables = {
          params: {
            refreshToken: currentUser.refreshToken,
          },
        };

        const { data, error } = await execute(variables);

        // Handle errors
        if (error) {
          // If refresh token fails, clear local data and redirect to login
          this.clearLocalUserData();
          return { statusCode: 401, error: 'Refresh token failed' };
        }

        // Handle successful refresh
        if (data?.refreshToken?.data) {
          const { auth, user } = data.refreshToken.data;
          if (auth && user) {
            // Update current user with new tokens
            this.currentUser.auth = auth;
            this.currentUser.user = user;
            this.setCurrentUser({ auth, user });

            return { statusCode: 200, data: { auth, user } };
          }
        }

        // If we get here, response format is unexpected
        this.clearLocalUserData();
        return { statusCode: 400, error: 'Invalid refresh response format' };
      } catch (error: unknown) {
        this.clearLocalUserData();
        return { statusCode: 500, error: 'Network error during refresh' };
      }
    },

    /**
     * Handle logout with API call
     */
    async handleLogout() {
      try {
        // Call logout API with access token in header
        const { execute } = useMutation(mutationLogoutUser);
        await execute();
        this.clearLocalUserData();
      } catch (error: unknown) {
        // Clear local data even if API call fails
        this.clearLocalUserData();
      }
    },

    /**
     * Clear local user data and reset stores
     */
    clearLocalUserData() {
      const storage = useStorage();

      storage.setStorageSync('currentUser', {
        auth: {
          accessToken: '',
          refreshToken: '',
          expired: '',
          tokenType: '',
        },
        user: {
          userId: '',
          email: '',
          name: '',
        },
        error: 'logout',
      });
      this.currentUser.auth = {
        accessToken: '',
        refreshToken: '',
        expired: '',
        tokenType: '',
      };
      this.currentUser.user = {
        userId: '',
        email: '',
        name: '',
      };

      // Reset chat stores when logout
      this.resetChatStores();
    },

    async setCurrentUser(data: { auth: Auth; user: User }) {
      try {
        const storage = useStorage();
        storage.setStorageSync('currentUser', { ...data });
        this.currentUser.auth = data.auth;
        this.currentUser.user = data.user;
      } catch (error: unknown) {
        if (error && typeof error === 'object' && 'response' in error) {
          const httpError = error as { response?: { status?: number } };
          if (httpError.response?.status === 401) {
            this.handleLogout();
          }
        }
      }
    },

    // Login state actions
    clearLoginError() {
      this.loginError = '';
    },

    setLoginError(error: string) {
      this.loginError = error;
    },

    // Reset chat stores when login or logout
    async resetChatStores() {
      try {
        // Dynamic import to avoid circular dependency
        const { useAudioMessageStore } = await import(
          '../audio_chat/audio_message_store'
        );
        const chatStore = useAudioMessageStore();
        chatStore.resetStore();
      } catch (error) {}
    },
  },
});
