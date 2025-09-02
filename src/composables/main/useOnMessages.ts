import { useSubscription } from 'villus';
import { watch } from 'vue';
import {
  AudioMessageData,
  OnMessagesPayload,
  OnMessagesResponse,
  SubscriptionMessageType,
} from '../../model/audio_chat/audioMessage';
import { subscriptionOnMessages } from '../../pages/audio_chat/graphql/subscriptionOnMessages';
import { useAudioMessageStore } from '../../stores/audio_chat/audio_message_store';

/**
 * Composable for handling OnMessages subscription
 * Automatically adds received messages to the chat message list
 */
export function useOnMessages() {
  const audioMessageStore = useAudioMessageStore();

  // Handle subscription messages (multi-type support)
  const handleSubscriptionMessage = (messagePayLoad: OnMessagesPayload) => {
    // Handle different message types
    switch (messagePayLoad.type) {
      case SubscriptionMessageType.MASTER_FILE_MESSAGE: // Type 0
        break;

      case SubscriptionMessageType.MASTER_FILE_PROCESSING: // Type 1
        break;

      case SubscriptionMessageType.WEB_MESSAGE: // Type 2
        break;

      case SubscriptionMessageType.AUDIO_MESSAGE: // Type 3
        audioMessageStore.handleAudioMessage(
          messagePayLoad.data as AudioMessageData
        );
        break;

      case SubscriptionMessageType.AUDIO_PROCESSING:
        if (messagePayLoad.data.status === 1) {
          // Add a loading message for transcription using provided text or fallback
          audioMessageStore.defaultStreamMessage();
        } else if (messagePayLoad.data.content) {
          // Process realtime response
          audioMessageStore.processStreamMessage(
            messagePayLoad.data.content as string
          );
        }
        // Type 4
        break;

      default:
        break;
    }
  };

  // Handle new messages from subscription
  const handleNewMessage = (response: OnMessagesResponse) => {
    if (response?.onMessages?.data) {
      handleSubscriptionMessage(response.onMessages.data);
    }
  };

  // Set up the subscription
  const { data } = useSubscription({
    query: subscriptionOnMessages,
  });

  // Watch for subscription data changes
  watch(
    data,
    (newData) => {
      if (newData) {
        const response = newData as OnMessagesResponse;
        handleNewMessage(response);
      }
    },
    { immediate: true }
  );
}
