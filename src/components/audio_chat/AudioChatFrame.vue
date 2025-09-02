<template>
  <div class="chat-frame">
    <div class="chat-frame__container">
      <!-- Empty State when no messages -->
      <AudioChatEmpty
        v-if="
          chatMessageStore.isInitChat &&
          chatMessageStore.chatMessageList.length === 0
        "
        @file-select="handleFileSelect"
        @upload-success="handleFileUploadSuccess"
      />

      <!-- Chat UI when has messages -->
      <template v-else>
        <AudioChatList />
        <AudioChatInput />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useChatDataFetcher } from '../../composables/audio_chat/useChatDataFetcher';
import { useChatUploadHandler } from '../../composables/audio_chat/useChatUploadHandler';
import { useAudioMessageStore } from '../../stores/audio_chat/audio_message_store';
import AudioChatEmpty from './AudioChatEmpty.vue';
import AudioChatInput from './AudioChatInput.vue';
import AudioChatList from './AudioChatList.vue';

// Composables
const { t } = useI18n();
const chatMessageStore = useAudioMessageStore();

// Define props
interface Props {
  activeTab?: number;
}

const props = withDefaults(defineProps<Props>(), {
  activeTab: 3,
});

// Auto-fetch initial chat data on mount (fetchInitialChatData available for manual refresh)
useChatDataFetcher();

// Handle upload events - fetch messages when transitioning from empty state
const { handleFileSelect, handleFileUploadSuccess } =
  useChatUploadHandler(true);
</script>

<style lang="scss" scoped>
.chat-frame {
  height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;

  &__container {
    display: flex;
    flex-direction: column;
    background: white;
    height: 100vh;
    flex: 1;
    position: relative;
    box-shadow: 0 4px 12px rgba($black, 0.1);
  }

  &__disabled {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: $gray-900;
  }

  &__disabled-text {
    margin-top: 16px;
    font-size: 16px;
  }
}
</style>
