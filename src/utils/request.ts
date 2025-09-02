import axios from 'axios';
import { mutationRefreshToken } from 'src/pages/auth/graphql/mutationRefreshToken';
import { authStore } from 'src/stores/auth/auth_store';
import {
  ClientOptions,
  ClientPluginContext,
  cache,
  dedup,
  fetch,
  handleSubscriptions,
} from 'villus';

import { createClient } from 'graphql-ws';
import { ERROR_CODES } from './errorCodes';
import { useRouter } from 'vue-router';
import { ROUTER } from './routerConstant';
import { PUBLIC_FUNCTION_NAME } from './constants';
import { showSessionExpiredDialog } from './sessionExpiredDialog';
import { Dialog } from 'quasar';
import { i18n } from 'src/boot/i18n';
import ErrorDialog from 'src/components/others/ErrorDialog.vue';
import { nextTick } from 'vue';

export const request = axios.create({
  withCredentials: false,
});

request.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    console.log('error', error);
    return Promise.reject(new Error(error).message);
  }
);

request.interceptors.response.use(
  (response) => {
    console.log('.....', response);
    return response.data;
  },
  (error) => {
    console.log('error', error);
    return Promise.reject(new Error(error).message);
  }
);

const callRefreshToken = async (option, refreshToken = '') => {
  const bodyRequest = JSON.stringify({
    query: mutationRefreshToken,
    variables: { params: { refreshToken: refreshToken } },
  });
  const result = await window.fetch(option.url, {
    ...option,
    body: bodyRequest,
  });
  const response = await result.json();
  if (!response?.errors?.length) {
    const auth = response.data.refreshToken?.data?.auth;
    if (auth) {
      authStore().setCurrentUser(auth);
      return auth;
    }
  }
  return false;
};

const showNetworkErrorDialog = () => {
  const t: any = i18n.global.t;
  Dialog.create({
    component: ErrorDialog,
    componentProps: {
      description: t('common.messages.networkError'),
      okLabel: t('common.ok'),
      cancelLabel: t('common.cancel'),
    },
  });
};

const showForceReloadDialog = () => {
  const t: any = i18n.global.t;
  Dialog.create({
    component: ErrorDialog,
    componentProps: {
      description: t('common.messages.forceReload'),
      okLabel: t('common.ok'),
      persistent: true,
    },
  }).onOk(() => {
    window.location.reload();
  });
};

const fetchAPI = async (input: RequestInfo | URL, option) => {
  try {
    const result = await window.fetch(input, option);
    const response = await result.clone().json();
    const errors = response?.errors as any[];

    if (
      errors?.length &&
      errors.find((e) =>
        [
          ERROR_CODES.UNAUTHORIZED,
          ERROR_CODES.TOKEN_EXPIRED,
          ERROR_CODES.TOKEN_INVALID,
          ERROR_CODES.UNAUTHENTICATED,
        ].includes(e?.code)
      )
    ) {
      if (PUBLIC_FUNCTION_NAME.find((e) => option.body.includes(e))) {
        useRouter().push(ROUTER.LOGIN.PATH);
      }

      const storeAuth = authStore();
      const newAuth = await callRefreshToken(
        option,
        storeAuth.currentUser.auth.refreshToken
      );

      if (newAuth) {
        option.headers.Authorization = 'Bearer ' + newAuth.accessToken;
        return await window.fetch(input, option);
      } else {
        // Show session expired dialog before redirecting
        showSessionExpiredDialog(() => {
          storeAuth.clearLocalUserData();
          window.location.href = '#' + ROUTER.LOGIN.PATH;
          // Current villus doesn't support unsubscribe the subscription
          // => Need to reload for disconnect current subscription
          nextTick(() => {
            window.location.reload();
          });
        });
      }
    }
    if (
      errors?.length &&
      errors.find((e) =>
        [ERROR_CODES.BAD_REQUEST, ERROR_CODES.INTERNAL_SERVER_ERROR].includes(
          e?.code
        )
      )
    ) {
      showNetworkErrorDialog();
    }
    return result;
  } catch (error) {
    showNetworkErrorDialog();
    throw error;
  }
};

const fetchPlugin = fetch({ fetch: fetchAPI as any });

export const villusClient = () => {
  const storeAuth = authStore();

  function authPlugin({ opContext }: ClientPluginContext) {
    const currentUser = storeAuth.getCurrentUser;
    opContext.headers.Authorization =
      'Bearer ' + currentUser?.auth?.accessToken;
  }

  const wsURL = process.env.SOCKET_URL || '';
  const currentUser = storeAuth.getCurrentUser;
  const subscriptionsHandler = handleSubscriptions((operation) => {
    const wsClient = createClient({
      url: wsURL,
      connectionParams: {
        headers: {
          authorization: 'Bearer ' + (currentUser?.auth?.accessToken || ''),
        },
      },
      keepAlive: 15_000, // 10 seconds
      retryAttempts: Infinity,
      retryWait: (retries) => {
        return new Promise((resolve) => setTimeout(resolve, retries * 100));
      },
      on: {
        closed: () => {
          showForceReloadDialog();
        },
      },
    });
    return {
      subscribe: (obs) => {
        wsClient.subscribe(
          {
            query: operation.query,
            variables: operation.variables,
          },
          obs as any
        );

        return {
          unsubscribe: () => {
            // No OP
          },
        };
      },
    };
  });

  const options: ClientOptions = {
    url: process.env.API_URL || '',
    use: [authPlugin, subscriptionsHandler, dedup(), cache(), fetchPlugin],
    cachePolicy: 'network-only',
  };

  return options;
};
