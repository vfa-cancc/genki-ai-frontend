import { ref, nextTick, onMounted, onUnmounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useAudioMessageStore } from '../../stores/audio_chat/audio_message_store';

/**
 * Composable for chat message operations and Japanese input handling
 */
export const useChatInput = () => {
  const chatMessageStore = useAudioMessageStore();

  // Store refs
  const { isLoading } = storeToRefs(chatMessageStore);

  // Text input state
  const textInput = ref('');
  const chatInput = ref<{ nativeEl: HTMLElement } | null>(null);

  // Japanese input composition state
  const isAllowSend = ref(true);

  // Japanese composition event handlers
  const compositionEnd = () => {
    isAllowSend.value = true;
  };

  const compositionStart = () => {
    isAllowSend.value = false;
  };

  const compositionUpdate = () => {
    isAllowSend.value = false;
  };

  // Setup input listeners for Japanese composition
  const setupInputListeners = () => {
    const inputElement = chatInput.value?.nativeEl;
    if (inputElement) {
      inputElement.addEventListener('compositionstart', compositionStart);
      inputElement.addEventListener('compositionupdate', compositionUpdate);
      inputElement.addEventListener('compositionend', compositionEnd);
    }
  };

  const cleanupInputListeners = () => {
    const inputElement = chatInput.value?.nativeEl;
    if (inputElement) {
      inputElement.removeEventListener('compositionstart', compositionStart);
      inputElement.removeEventListener('compositionupdate', compositionUpdate);
      inputElement.removeEventListener('compositionend', compositionEnd);
    }
  };

  // Auto setup/cleanup
  onMounted(() => {
    setupInputListeners();
  });

  onUnmounted(() => {
    cleanupInputListeners();
  });

  // Check if waiting for API response
  const isWaitingForResponse = () => {
    const lastMessage = chatMessageStore.getCurrentResponseMessage();
    return lastMessage && lastMessage.content === '';
  };

  // Send message function
  const handleSendQuestion = async (): Promise<void> => {
    if (
      !textInput.value?.trim() ||
      !isAllowSend.value ||
      isLoading.value ||
      isWaitingForResponse()
    )
      return;

    const question = textInput.value.trim();
    textInput.value = '';

    try {
      // Add user message first
      await chatMessageStore.addMessage(question);

      // Send message to API
      await chatMessageStore.sendMessage(question);

      // Scroll to latest message
      chatMessageStore.scrollToTheLastMess();
    } catch (error) {}

    // Focus back to input
    await nextTick();
    chatInput.value?.nativeEl?.focus();
  };

  // Handle Enter key press
  const handlePressEnterToSend = async (
    event: KeyboardEvent
  ): Promise<void> => {
    if (
      !textInput.value?.trim() ||
      !isAllowSend.value ||
      isWaitingForResponse()
    )
      return;
    if (event.key === 'Enter') {
      if (event.shiftKey) {
        // Allow shift+enter for new line
        return;
      }

      event.preventDefault();
      await handleSendQuestion();
    }
  };

  // Handle search/send click
  const handleSearchClick = (): void => {
    // Only send if there's text and icon is enabled, and not waiting for response
    if (
      textInput.value?.trim() &&
      isAllowSend.value &&
      !isLoading.value &&
      !isWaitingForResponse()
    ) {
      handleSendQuestion();
    }
  };

  return {
    // State
    textInput,
    chatInput,
    isAllowSend,
    isLoading,

    // Methods
    handleSendQuestion,
    handlePressEnterToSend,
    handleSearchClick,
    setupInputListeners,
    cleanupInputListeners,
    isWaitingForResponse,
  };
};
