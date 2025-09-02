<template>
  <div class="tab-menu">
    <!-- User Header Section -->
    <div class="tab-menu__user-header">
      <div class="tab-menu__user-info">
        <div class="tab-menu__user-details">
          <div class="tab-menu__user-name">
            {{ currentUser.user?.name || 'Genki User' }}
          </div>
        </div>
        <div class="tab-menu__user-avatar-container">
          <!-- <q-avatar size="40px" class="tab-menu__user-avatar">
            <img src="/images/home/menu/icon_avatar.jpeg" />
          </q-avatar> -->

          <!-- Custom Avatar -->
          <div class="tab-menu__custom-avatar">
            <span class="tab-menu__avatar-text">言</span>
          </div>

          <!-- Online status indicator -->
          <div class="tab-menu__online-status"></div>
        </div>
      </div>
    </div>

    <!-- Blue Divider Line -->
    <div class="tab-menu__divider"></div>

    <!-- Tab Menu Body -->
    <div class="tab-menu__body">
      <div class="tab-menu__view-label">{{ t('home.tabMenu.userView') }}</div>
      <div class="tab-menu__list">
        <div
          v-for="tab in tabs"
          :key="tab.id"
          :class="[
            'tab-menu__item',
            { 'tab-menu__item--active': activeTab === tab.id },
            { 'tab-menu__item--disabled': tab.disabled },
          ]"
          @click="handleTabClick(tab)"
        >
          <div class="tab-menu__item-icon">
            <img
              :src="activeTab === tab.id ? tab.iconActive : tab.icon"
              :alt="tab.title"
            />
          </div>
          <div class="tab-menu__item-content">
            <div class="tab-menu__item-title">{{ tab.title }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Logout Section -->
    <div class="tab-menu__logout">
      <div class="tab-menu__logout-item">
        <div class="tab-menu__logout-left" @click="handleLogout">
          <div class="tab-menu__logout-icon">
            <img src="/images/home/menu/icon_logout.png" alt="Logout" />
          </div>
          <div class="tab-menu__logout-text">
            {{ t('home.tabMenu.logout') }}
          </div>
        </div>
        <div class="tab-menu__logout-logo">
          <img src="/images/home/menu/logo-blue.png" alt="Logo" />
        </div>
      </div>
    </div>

    <!-- Custom Dialog -->
    <CustomDialog
      v-model:visible="showLogoutDialog"
      :description="t('home.tabMenu.logoutConfirmMessage')"
      :descriptionColor="'#e74c3c'"
      :showCancelButton="true"
      :cancelText="t('home.tabMenu.logoutCancel')"
      :okText="t('home.tabMenu.logoutConfirm')"
      @ok="confirmLogout"
      @cancel="cancelLogout"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { authStore } from '../../stores/auth/auth_store';
import CustomDialog from '../others/CustomDialog.vue';
import { ROUTER } from '../../utils/routerConstant';

// Define emits
const emit = defineEmits(['tab-changed']);

// Composables
const router = useRouter();
const store = authStore();
const { t } = useI18n();

// Reactive data
const activeTab = ref(3);
const currentUser = computed(() => store.getCurrentUser);
const showLogoutDialog = ref(false);

const tabs = ref([
  {
    id: 1,
    title: t('home.tabMenu.webBot'),
    icon: '/images/home/menu/icon_smart_toy.png',
    iconActive: '/images/home/menu/icon_smart_toy_blue.png',
    disabled: true,
  },
  {
    id: 2,
    title: t('home.tabMenu.internalBot'),
    icon: '/images/home/menu/icon_business.png',
    iconActive: '/images/home/menu/icon_business_blue.png',
    disabled: true,
  },
  {
    id: 3,
    title: t('home.tabMenu.meetingNotes'),
    icon: '/images/home/menu/icon_description.png',
    iconActive: '/images/home/menu/icon_description_blue.png',
    disabled: false,
  },
  {
    id: 4,
    title: t('home.tabMenu.mySpace'),
    icon: '/images/home/menu/icon_folder.png',
    iconActive: '/images/home/menu/icon_folder_blue.png',
    disabled: true,
  },
]);

// Methods
const handleTabClick = (tab: { id: number; disabled: boolean }): void => {
  if (!tab.disabled) {
    activeTab.value = tab.id;
    emit('tab-changed', tab.id);
  }
};

const handleLogout = (): void => {
  showLogoutDialog.value = true;
};

const confirmLogout = async (): Promise<void> => {
  try {
    // Call API logout and wait for completion
    await store.handleLogout();

    // Navigate to login page after successful logout
    router.push(ROUTER.LOGIN.PATH);
    // Current villus doesn't support unsubscribe the subscription
    // => Need to reload for disconnect current subscription
    nextTick(() => {
      window.location.reload();
    });
  } catch (error) {
    // Even if API fails, still redirect to login
    router.push(ROUTER.LOGIN.PATH);
  }
};

const cancelLogout = (): void => {
  // Close the dialog without action
};
</script>

<style scoped lang="scss">
.tab-menu {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: $gray-400;
  border-bottom-right-radius: 10px;

  &__user-header {
    padding: 24px 16px 8px 16px;
    background: $gray-400;
  }

  &__user-info {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  &__user-avatar-container {
    position: relative;
  }

  &__user-avatar {
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  &__custom-avatar {
    width: 50px;
    height: 50px;
    background: $white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 8px rgba($black, 0.1);
  }

  &__avatar-text {
    font-size: 18px;
    font-weight: 400;
    color: #333333;
    line-height: 1;
  }

  &__online-status {
    position: absolute;
    bottom: 3px;
    right: 3px;
    width: 10px;
    height: 10px;
    background: $green-500;
    border: 2px solid white;
    border-radius: 50%;
  }

  &__user-details {
    flex: 1;
  }

  &__user-name {
    font-size: 16px;
    font-weight: 400;
    margin-bottom: 2px;
    line-height: 1.2;
    white-space: pre-line;
  }

  &__divider {
    height: 1px;
    background: $blue-600;
    margin: 0 20px;
  }

  &__body {
    flex: 1;
    padding: 16px 20px 16px 20px;
  }

  &__view-label {
    font-size: 16px;
    font-weight: 400;
    margin-bottom: 16px;
    letter-spacing: 0.5px;
    text-align: center;
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  &__item {
    display: flex;
    align-items: center;
    padding: 8px 20px;
    border-radius: 50px;
    cursor: pointer;
    transition: all 0.2s ease;
    background: transparent;
    border: none;

    &:hover:not(&--disabled) {
      background: rgba($white, 0.1);
    }

    &--active {
      background: $gray-100;
      color: $blue-600;
      box-shadow: 0 4px 4px 0 rgba($black, 0.25);
    }

    &--disabled {
      cursor: not-allowed;
    }
  }

  &__item-icon {
    margin-right: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;

    img {
      width: 24px;
      height: 24px;
      object-fit: contain;
      filter: grayscale(1) brightness(0.6);
      transition: filter 0.2s ease;
    }

    .tab-menu__item--active & {
      color: $blue-600;

      img {
        filter: none;
      }
    }

    .tab-menu__item--disabled & img {
      filter: grayscale(1) brightness(0.4);
    }
  }

  &__item-content {
    flex: 1;
  }

  &__item-title {
    font-weight: 500;

    .tab-menu__item--active & {
      font-size: 16px;
      font-weight: 700;
      color: $blue-600;
    }

    .tab-menu__item--disabled & {
      font-size: 16px;
      font-weight: 400;
    }
  }

  &__logout {
    margin-top: auto;
  }

  &__logout-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    border-radius: 50px;
    cursor: pointer;
    transition: all 0.2s ease;
    background: transparent;

    &:hover {
      background: rgba($white, 0.1);
    }
  }

  &__logout-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  &__logout-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;

    img {
      width: 20px;
      height: 20px;
      object-fit: contain;
      filter: grayscale(1) brightness(0.6);
      transition: filter 0.2s ease;
    }

    .tab-menu__logout-item:hover & img {
      filter: grayscale(1) brightness(0.4);
    }
  }

  &__logout-text {
    font-size: 16px;
    font-weight: 500;
    color: rgba($black, 0.5);
  }

  &__logout-logo {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 80px;
    height: 30px;
    cursor: default;

    img {
      width: 80px;
      height: 30px;
      object-fit: contain;
    }
  }
}
</style>
