import { ref, nextTick, watch, onMounted } from 'vue';
import { QScrollArea } from 'quasar';
import { useAudioMessageStore } from '../../stores/audio_chat/audio_message_store';

/**
 * Composable for managing chat scroll functionality with automatic mounting
 * Handles auto-scrolling to bottom when new messages arrive
 */
export function useChatScroll() {
  const chatMessageStore = useAudioMessageStore();
  const scrollAreaRef = ref<QScrollArea | null>(null);

  const scrollToBottom = async (): Promise<void> => {
    await nextTick();
    if (scrollAreaRef.value) {
      const scrollTarget = scrollAreaRef.value.getScrollTarget();
      scrollAreaRef.value.setScrollPosition(
        'vertical',
        scrollTarget.scrollHeight,
        300
      );
    }
  };

  // Watch for changes in message list length
  watch(
    () => chatMessageStore.chatMessageList.length,
    () => {
      scrollToBottom();
    }
  );

  // Watch for loading changes to scroll
  watch(
    () => chatMessageStore.isLoading,
    async () => {
      await nextTick();
      scrollToBottom();
    }
  );

  // Auto-scroll to bottom on component mount
  onMounted(() => {
    scrollToBottom();
  });

  return {
    scrollAreaRef,
    scrollToBottom,
  };
}
