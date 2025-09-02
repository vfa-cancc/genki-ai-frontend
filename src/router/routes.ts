import { ROUTER } from 'src/utils/routerConstant';
import { RouteRecordRaw } from 'vue-router';
import MainLayout from '../layouts/MainLayout.vue';
import LoginPage from '../pages/auth/LoginPage.vue';
import HomeLayout from '../layouts/main/HomeLayout.vue';
import { AudioChatFrame } from 'src/components/audio_chat';

const routes: RouteRecordRaw[] = [
  {
    path: ROUTER.ROOT.PATH,
    component: MainLayout,
    meta: {
      authRequired: false,
      title: 'Medimony - Login',
    },
    children: [
      {
        path: '',
        component: LoginPage,
      },
    ],
  },
  {
    path: ROUTER.LOGIN.PATH,
    component: MainLayout,
    meta: {
      authRequired: false,
      title: 'Medimony - Login',
    },
    children: [
      {
        path: '',
        component: LoginPage,
      },
    ],
  },
  {
    path: ROUTER.AUDIO_CHAT.PATH,
    component: HomeLayout,
    meta: {
      authRequired: true,
      title: 'Medimony - Audio Chat',
    },
    children: [
      {
        path: '',
        component: AudioChatFrame,
      },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
];

export default routes;
