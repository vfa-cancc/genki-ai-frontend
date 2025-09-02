import { useAudioMessageStore } from '../../stores/audio_chat/audio_message_store';
// import { authStore } from '../../stores/auth/auth_store'; // Will be used later

/**
 * Unified composable for handling upload success and chat operations
 * Uses useFileUpload to access file data directly
 * Used by AudioChatFrame, AudioChatEmpty, and AudioChatInput
 */
export function useChatUploadHandler(shouldFetchMessages = true) {
  const audioMessageStore = useAudioMessageStore();

  const handleFileSelect = (): void => {
    // TODO: Implement file upload functionality
  };

  // Handle upload success - complete flow using new audio message system
  const handleFileUploadSuccess = async (): Promise<void> => {
    try {
      await audioMessageStore.scrollToTheLastMess();
    } catch (error) {}
  };

  return {
    handleFileSelect,
    handleFileUploadSuccess,
  };
}
