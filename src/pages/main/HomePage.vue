<template>
  <div class="home-page">
    <div class="home-page__container">
      <!-- Left Side - Tab Menu -->
      <div class="home-page__sidebar">
        <HomeTabMenu @tab-changed="handleTabChange" />
      </div>

      <!-- Right Side - Chat Frame -->
      <div class="home-page__content">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import HomeTabMenu from '../../components/main/HomeTabMenu.vue';

// Reactive data
const activeTab = ref<number>(3); // Tab 3 is default active

// Event handlers
const handleTabChange = (tabNumber: number): void => {
  if (tabNumber === 3) {
    activeTab.value = tabNumber;
  }
};
</script>

<style lang="scss">
.home-page {
  height: 100vh;
  background-color: white;
  overflow: hidden;

  &__container {
    display: flex;
    height: 100%;
    gap: 0;
  }

  &__sidebar {
    min-width: 240px;
    width: 20vw;
    max-width: 320px;
    flex-shrink: 0;
  }

  &__content {
    flex: 1;
    display: flex;
  }
}
</style>
