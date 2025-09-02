<template>
  <div class="chat-list">
    <!-- Header Info Bar - Fixed at top -->
    <div class="chat-list__header">
      <div class="chat-list__auto-delete">
        <span class="chat-list__auto-delete-text">{{ countdownText }}</span>
        <div class="chat-list__auto-delete-line"></div>
      </div>
      <div class="chat-list__bulk-download" @click="handleBulkDownload">
        <img
          src="/images/home/chat/icon_download_blue.png"
          alt="Download"
          class="chat-list__download-icon"
        />
        <span class="chat-list__download-text">{{
          t('home.chatList.bulkDownload')
        }}</span>
        <div class="chat-list__download-line"></div>
      </div>
    </div>

    <q-scroll-area style="width: 100%" class="chat-list__scroll-area">
      <q-infinite-scroll
        @load="onLoad"
        reverse
        style="height: 100%"
        :offset="isDisable"
      >
        <template v-slot:loading>
          <div class="row justify-center q-my-md">
            <q-spinner color="primary" name="dots" size="40px" />
          </div>
        </template>
        <div class="chat-list__container">
          <!-- Chat Messages -->
          <div
            v-for="message in chatMessageStore.chatMessageList"
            :key="message.audioMessageId"
            :id="message.audioMessageId"
            class="chat-list__message-box"
          >
            <AudioChatMessage :message="message" />
          </div>
        </div>
      </q-infinite-scroll>
    </q-scroll-area>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAudioMessageStore } from '../../stores/audio_chat/audio_message_store';
import { useChatListActions } from '../../composables/audio_chat/useChatListActions';
import { useChatInfiniteScroll } from '../../composables/audio_chat/useChatInfiniteScroll';
import AudioChatMessage from './AudioChatMessage.vue';
import { getCountdownText } from '../../utils/convertDate';

// Composables
const { t } = useI18n();
const chatMessageStore = useAudioMessageStore();

// Chat scroll functionality (auto-initialized on mount, scrollAreaRef for template)
// const { scrollAreaRef } = useChatScroll();

// Infinite scroll functionality
const { onLoad, isDisable, initializeInfiniteScroll } = useChatInfiniteScroll();

// Chat list actions
const { handleBulkDownload } = useChatListActions();

// Countdown timer state
const currentTime = ref(Date.now());
let timer: NodeJS.Timeout | null = null;

// Computed property for countdown text
const countdownText = computed(() => {
  return t('home.chatList.autoDeleteTimerHour');
  /* const audioCreatedAt = chatMessageStore.getCurrentAudioCreatedAt;

  if (!audioCreatedAt) {
    return t('home.chatList.autoDeleteTimer');
  }
  // Use utility function to get countdown text
  const { text, remainingMinutes } = getCountdownText(
    audioCreatedAt,
    currentTime.value,
    60
  );
  return text;
  */
});

// Timer to update current time every minute
const startCountdownTimer = () => {
  timer = setInterval(() => {
    currentTime.value = Date.now();
  }, 60000); // Update every minute
};

const stopCountdownTimer = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
};

// Initialize infinite scroll after component mount and initial data is loaded
onMounted(async () => {
  initializeInfiniteScroll();
  // startCountdownTimer();
});

onUnmounted(() => {
  // stopCountdownTimer();
});
</script>

<style scoped lang="scss">
.chat-list {
  height: calc(100% - 100px);
  flex-grow: 1;
  display: flex;
  flex-direction: column;

  &__header {
    position: sticky;
    top: 0;
    z-index: 100;
    background-color: white;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 20px 30px;
  }

  &__scroll-area {
    height: calc(100% - 60px);
    flex: 1;
  }

  &__container {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  &__auto-delete {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }

  &__auto-delete-text {
    font-size: 12px;
    color: rbga($black, 0.5);
    font-weight: 400;
    line-height: 1.4;
    margin-bottom: 4px;
  }

  &__auto-delete-line {
    width: 100%;
    height: 1px;
    background-color: $gray-600;
    border-radius: 0.5px;
  }

  &__bulk-download {
    display: flex;
    flex-direction: column;
    align-items: center;
    cursor: pointer;
    position: relative;

    &:hover {
      .chat-list__download-text {
        color: $blue-600;
      }
      .chat-list__download-line {
        background-color: $blue-600;
      }
    }
  }

  &__download-icon {
    width: 16px;
    height: 16px;
    margin-bottom: 2px;
  }

  &__download-text {
    font-size: 12px;
    color: $blue-500;
    font-weight: 400;
    line-height: 1.4;
    transition: color 0.2s ease;
    margin-bottom: 4px;
  }

  &__download-line {
    width: 100%;
    height: 1px;
    background-color: $blue-500;
    border-radius: 0.5px;
    transition: background-color 0.2s ease;
  }

  &__message-box {
    display: flex;
    flex-direction: column;
    margin-bottom: 15px;
  }
}
</style>
