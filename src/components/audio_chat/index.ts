import { defineAsyncComponent } from 'vue';

export const AudioChatEmpty = defineAsyncComponent(
  () => import('./AudioChatEmpty.vue')
);

export const AudioChatFrame = defineAsyncComponent(
  () => import('./AudioChatFrame.vue')
);

export const AudioChatInput = defineAsyncComponent(
  () => import('./AudioChatInput.vue')
);

export const AudioChatList = defineAsyncComponent(
  () => import('./AudioChatList.vue')
);

export const AudioChatMessage = defineAsyncComponent(
  () => import('./AudioChatMessage.vue')
);

export const AudioChatUploadModal = defineAsyncComponent(
  () => import('./AudioChatUploadModal.vue')
);
