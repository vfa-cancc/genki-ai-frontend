import { route } from 'quasar/wrappers';
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory,
} from 'vue-router';

import { authStore } from 'src/stores/auth/auth_store';
import { ROUTER } from '../utils/routerConstant';
import routes from './routes';
/*
 * If not building with SSR mode, you can
 * directly export the Router instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Router instance.
 */

const DEFAULT_TITLE = 'Medimony';

export default route(function (/* { store, ssrContext } */) {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : process.env.VUE_ROUTER_MODE === 'history'
    ? createWebHistory
    : createWebHashHistory;

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),

    routes,

    // Leave this as is and make changes in quasar.conf.js instead!
    // quasar.conf.js -> build -> vueRouterMode
    // quasar.conf.js -> build -> publicPath
    history: createHistory(process.env.VUE_ROUTER_BASE),
  });
  Router.beforeEach((to, from, next) => {
    const auth = authStore();
    const isAuth = Boolean(auth?.getCurrentUser?.auth?.accessToken);

    // If user is authenticated and trying to access login or root page
    if (isAuth && [ROUTER.LOGIN.PATH, ROUTER.ROOT.PATH].includes(to.path)) {
      // Avoid infinite loop: only redirect if coming from a different valid path
      if (
        from.path !== to.path &&
        ![ROUTER.ROOT.PATH, ROUTER.LOGIN.PATH].includes(from.path)
      ) {
        next(from.path);
      } else {
        // Default redirect to main page for authenticated users
        next(ROUTER.AUDIO_CHAT.PATH);
      }
      return; // Important: stop execution here
    }

    // Check if route requires authentication
    if (to.meta.authRequired) {
      if (isAuth) {
        next();
      } else {
        next(ROUTER.LOGIN.PATH);
      }
    } else {
      next();
    }
  });
  Router.afterEach((to) => {
    document.title = (to.meta.title as string) || DEFAULT_TITLE;
  });
  return Router;
});
