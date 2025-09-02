import { defineAsyncComponent } from 'vue';

export const CustomInput = defineAsyncComponent(
  () => import('./CustomInput.vue')
);

export const CustomDialog = defineAsyncComponent(
  () => import('./CustomDialog.vue')
);