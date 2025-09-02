import { ref, computed } from 'vue';
import { useAudioMessageStore } from '../../stores/audio_chat/audio_message_store';

/**
 * Composable for managing infinite scroll load more functionality
 * Handles loading more messages when scrolling from bottom to top
 */
export function useChatInfiniteScroll() {
  const chatMessageStore = useAudioMessageStore();
  const isDisable = ref(-1); // Controls when to stop loading

  /**
   * Check if we can load more messages
   */
  const canLoadMore = computed(() => {
    return (
      chatMessageStore.hasMore &&
      !chatMessageStore.isLoading &&
      !chatMessageStore.loadingMore &&
      chatMessageStore.paging?.isNext === true
    );
  });

  /**
   * Handle infinite scroll load event
   * Called when user scrolls to the top (reverse scroll)
   */
  const onLoad = async (index: number, done: (stop?: boolean) => void) => {
    try {
      if (!canLoadMore.value) {
        isDisable.value = -1;
        done(true); // Stop loading
        return;
      }

      // Load more messages using the store method
      const result = await chatMessageStore.loadMoreMessages();

      if (!result || result.data.length === 0) {
        isDisable.value = -1;
        done(true); // Stop loading - no more data
        return;
      }

      done(); // Continue loading (don't pass true)
    } catch (error) {
      isDisable.value = -1;
      done(true); // Stop loading on error
    }
  };

  /**
   * Initialize infinite scroll
   * Called when component mounts
   */
  const initializeInfiniteScroll = () => {
    // Enable infinite scroll after initial load
    isDisable.value = 0;
  };

  /**
   * Reset infinite scroll state
   * Called when starting fresh chat or resetting
   */
  const resetInfiniteScroll = () => {
    isDisable.value = -1;
  };

  return {
    onLoad,
    isDisable,
    canLoadMore,
    initializeInfiniteScroll,
    resetInfiniteScroll,
  };
}
