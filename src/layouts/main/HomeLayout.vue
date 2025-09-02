<template>
  <q-layout view="lFf lff lFf">
    <q-page-container>
      <q-page>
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
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { useOnMessages } from 'src/composables/main/useOnMessages';
import { ref } from 'vue';
import HomeTabMenu from '../../components/main/HomeTabMenu.vue';
import moment from 'moment';

// Reactive data
const activeTab = ref<number>(3); // Tab 3 is default active

// Event handlers
const handleTabChange = (tabNumber: number): void => {
  if (tabNumber === 3) {
    activeTab.value = tabNumber;
  }
};

// Initialize chat subscription system (auto-initialized on mount)
useOnMessages();

let leaveAt: Date;
window.addEventListener('focus', () => {
  // Leave tab more than 5 minutes will be force reload after user re-focus tab
  if (leaveAt && moment(new Date()).diff(leaveAt, 'minutes') > 3) {
    window.location.reload();
  }
});

window.addEventListener('blur', () => {
  leaveAt = new Date();
});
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

.q-layout {
  height: 100vh;
  overflow: hidden;
}
</style>
