import { defineAsyncComponent } from 'vue';

// Async components (for lazy loading)
export const LoginComponent = defineAsyncComponent(
  () => import('./LoginComponent.vue')
);
