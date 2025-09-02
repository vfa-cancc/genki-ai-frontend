import { onMounted } from 'vue';
import { useAudioMessageStore } from '../../stores/audio_chat/audio_message_store';
import { useQuasar } from 'quasar';

/**
 * Composable for fetching initial chat data with automatic mounting
 * Used in AudioChatFrame to determine whether to show empty state or chat UI
 */
export function useChatDataFetcher() {
  const $q = useQuasar();
  const chatMessageStore = useAudioMessageStore();

  const fetchInitialChatData = async (): Promise<number> => {
    try {
      // Fetch existing chat history
      const messageCount = await chatMessageStore.fetchAudioMessage();
      return messageCount;
    } catch (error) {
      return 0;
    }
  };

  // Auto-initialize on component mount
  onMounted(async () => {
    $q.loading.show();
    await fetchInitialChatData();
    $q.loading.hide();
  });

  return {
    fetchInitialChatData,
  };
}
