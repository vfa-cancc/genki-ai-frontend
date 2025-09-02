import moment from 'moment';
import { defineStore } from 'pinia';
import { useMutation, useQuery } from 'villus';
import {
  AUDIO_MESSAGE_CONFIG,
  AudioMessage,
  AudioMessageData,
  AudioMessagePaging,
  createAudioMessagePagingParams,
  GetAudioMessagesResult,
  MessageType,
  SendAudioMessageParams,
  SendAudioMessageResponse,
} from '../../model/audio_chat/audioMessage';
import { mutationSendAudioMessage } from '../../pages/audio_chat/graphql/mutationSendAudioMessage';
import { queryGetAudioMessages } from '../../pages/audio_chat/graphql/queryGetAudioMessages';

// Audio Message Store State
interface AudioMessageState {
  // Messages data
  isInitChat: boolean;
  chatMessageList: AudioMessage[];
  paging: AudioMessagePaging | null;

  // Current audio session
  currentAudioId: string | null;
  currentAudioCreatedAt: string | null;

  // Loading states
  isLoading: boolean;
  loadingMore: boolean;
  error: string | null;

  // UI states
  hasMore: boolean;

  // Chat UI states
  responseMessage: string;

  // Flag to prevent adding default response if subscription already handled
  subscriptionHandled: boolean;

  streamMessage?: AudioMessage;
  isStartStream: boolean;
}

export const useAudioMessageStore = defineStore('audioMessageStore', {
  state: (): AudioMessageState => ({
    // Messages data
    isInitChat: false,
    chatMessageList: [],
    paging: null,

    // Current audio session
    currentAudioId: null,
    currentAudioCreatedAt: null,

    // Loading states
    isLoading: false,
    loadingMore: false,
    error: null,

    // UI states
    hasMore: true,

    // Chat UI states
    responseMessage: '',

    // Flag to prevent adding default response if subscription already handled
    subscriptionHandled: false,

    streamMessage: undefined,

    isStartStream: false,
  }),

  getters: {
    // Get total message count
    totalMessages: (state) => state.paging?.totalCount ?? 0,

    // Get current audio ID
    getCurrentAudioId: (state) => state.currentAudioId,

    // Get current audio ID
    getCurrentAudioCreatedAt: (state) => state.currentAudioCreatedAt,

    // Check if we can load more
    canLoadMore: (state) =>
      state.hasMore && !state.isLoading && !state.loadingMore,

    // Get current page
    currentPage: (state) => state.paging?.page ?? 1,

    // Get messages in chat format for backward compatibility (now just returns the same array)
    chatMessages: (state): AudioMessage[] => state.chatMessageList,

    // Get loading state for UI
    isInitialLoading: (state) =>
      state.isLoading && state.chatMessageList.length === 0,
  },

  actions: {
    // Reset store (enhanced to include chat message store functionality)
    resetStore() {
      this.chatMessageList = [];
      this.paging = null;
      this.currentAudioId = null;
      this.currentAudioCreatedAt = null;
      this.isLoading = false;
      this.loadingMore = false;
      this.error = null;
      this.hasMore = true;

      // Reset chat UI states
      this.responseMessage = '';
      this.subscriptionHandled = false;
    },

    // Chat UI helper methods (from chat_message_store)
    defaultResponseMessage(
      content = '',
      type: MessageType = MessageType.DEFAULT_BOT,
      fileName?: string
    ) {
      const newMessage: AudioMessage = {
        audioMessageId: Math.random().toString(),
        type: type,
        content: content,
        createdAt: moment(Date.now()).format('MM/DD/YYYY HH:mm'),
        audio: {
          audioId: '',
          // Use provided fileName if available, otherwise empty
          fileName: fileName || '',
          createdAt: '',
        },
      };
      this.chatMessageList.push(newMessage);
    },

    defaultStreamMessage() {
      this.isStartStream = false;
      this.streamMessage = {
        audioMessageId: Math.random().toString(),
        type: MessageType.DEFAULT_BOT,
        content: '-1',
        createdAt: moment(Date.now()).format('MM/DD/YYYY HH:mm'),
        audio: {
          audioId: '',
          fileName: '',
          createdAt: '',
        },
      };
      this.chatMessageList.push(this.streamMessage);
    },

    processStreamMessage(chunk: string) {
      // If is start stream, add chunk to content
      if (this.streamMessage) {
        if (this.isStartStream) {
          this.streamMessage.content += chunk;
        } else {
          // If is not start stream, set content and start stream
          this.streamMessage.content = chunk;
          this.isStartStream = true;
        }
      } else {
        // add default stream message first
        this.defaultStreamMessage();
      }
      this.scrollToTheLastMess();
    },

    getCurrentResponseMessage() {
      return this.chatMessageList[this.chatMessageList.length - 1];
    },

    removeLastMessage() {
      const lastMessage = this.getCurrentResponseMessage();
      if (lastMessage && lastMessage.type === MessageType.DEFAULT_BOT) {
        this.chatMessageList.pop();
        this.isStartStream = false;
        this.streamMessage = undefined;
      }
    },

    addLastMessage(data: AudioMessage) {
      this.chatMessageList.push(data);
    },

    async clearSession() {
      this.responseMessage = '';
      this.isLoading = false;
      this.subscriptionHandled = false;
    },

    // Send message functionality (from chat_message_store)
    async sendMessage(question: string) {
      this.isLoading = true;

      // Reset subscription handled flag for new message
      this.subscriptionHandled = false;

      this.defaultResponseMessage();

      const sendParams: SendAudioMessageParams = {
        input: question,
        audioId: this.currentAudioId || '',
      };

      const params = {
        params: sendParams,
        cachePolicy: 'network-only',
      };

      try {
        const { execute } = useMutation(mutationSendAudioMessage);
        const { data, error } = await execute(params);
        if (error) throw error;
        const response = data as SendAudioMessageResponse;
        // Handle the new response structure
        if (!response.sendAudioMessage.data.result) {
          console.error(
            'Send audio message failed:',
            response.sendAudioMessage.data
          );
          // Handle case where result is false
          this.removeLastMessage();
        }
        this.clearSession();
        return data;
      } catch (error) {
        console.error('Error sending message:', error);
        this.removeLastMessage(); // Remove the loading message on error
        this.clearSession();
        throw error;
      }
    },

    // Scroll to last message (from chat_message_store)
    scrollToTheLastMess() {
      return new Promise<void>((resolve) => {
        if (this.chatMessageList.length > 0) {
          const [lastMessage] = this.chatMessageList.slice(-1);
          const timer = setTimeout(() => {
            const lastMessageElement = document.getElementById(
              lastMessage.audioMessageId
            );
            if (lastMessageElement) {
              lastMessageElement.scrollIntoView({
                behavior: 'smooth',
                block: 'end',
              });
            }
            clearTimeout(timer);
            resolve();
          }, 0);
        } else {
          resolve();
        }
      });
    },

    // Add message to chat (from chat_message_store)
    async addMessage(content: string) {
      try {
        const newMessage: AudioMessage = {
          audioMessageId: Math.random().toString(),
          type: MessageType.USER,
          content,
          createdAt: moment(Date.now()).format('MM/DD/YYYY HH:mm'),
        };

        this.chatMessageList = [...this.chatMessageList, newMessage];

        this.isLoading = false;
      } catch (error: unknown) {
        this.error = String(error);
      }
    },

    // Handle Type 3: Audio Message
    handleAudioMessage(data: AudioMessageData) {
      // Save audioId from subscription response for future use
      if (data.audio?.audioId) {
        this.currentAudioId = data.audio.audioId;
        this.currentAudioCreatedAt = data.audio.createdAt;
      }
      if (data.type === MessageType.FILE) {
        // Add a file message with file info
        this.defaultResponseMessage(
          data.content,
          MessageType.FILE,
          data.audio.fileName
        );
        this.scrollToTheLastMess();
        return;
      }

      // Remove any existing loading message (empty content)
      this.removeLastMessage();

      // Create new message from audio message data
      const newMessage: AudioMessage = {
        audioMessageId: data.audioMessageId,
        content: data.content,
        type: data.type, // Use the type from the payload
        createdAt: moment(Date.now()).format('MM/DD/YYYY HH:mm'),
        audio: {
          audioId: data.audio.audioId,
          fileName: data.audio.fileName,
          createdAt: data.audio.createdAt, // Will be filled if available
        },
      };

      // Add the new message to chat
      this.addLastMessage(newMessage);
      this.scrollToTheLastMess();
    },

    // Fetch audio messages (modified to update chatMessageList as well)
    async fetchAudioMessage() {
      try {
        // Fresh load - initialize messages
        const result = await this.initializeMessages();
        // Replace chatMessageList with audio messages converted to chat format
        this.chatMessageList = this.chatMessages as AudioMessage[];
        this.isInitChat = true;
        if (this.chatMessageList?.length) {
          const newestMessage =
            this.chatMessageList[this.chatMessageList.length - 1];
          if (newestMessage) {
            // if newest message is file which is processing and was uploaded within 10 mins
            if (
              newestMessage.type === MessageType.FILE &&
              moment(new Date()).diff(newestMessage.createdAt, 'minutes') <= 10
            ) {
              this.defaultStreamMessage();
              this.scrollToTheLastMess();
            }
          }
        }
        return result ? result.data.length : 0;
      } catch (error: unknown) {
        this.error = String(error);
        return 0;
      }
    },

    /**
     * Fetch audio messages
     * @param page Page number (1-based)
     * @param limit Items per page
     * @param isLoadMore Whether this is a load more operation
     */
    async fetchAudioMessages(
      page = 1,
      limit: number = AUDIO_MESSAGE_CONFIG.DEFAULT_PAGE_SIZE,
      isLoadMore = false
    ) {
      try {
        // Set loading state
        if (isLoadMore) {
          this.loadingMore = true;
        } else {
          this.isLoading = true;
          this.error = null;
        }

        // Create paging parameters
        const pagingParams = createAudioMessagePagingParams(page, limit);

        // Setup useQuery with execute pattern
        const { data } = await useQuery({
          query: queryGetAudioMessages,
          variables: { params: pagingParams },
        });

        const value = data.value;
        // Handle response data
        let result: GetAudioMessagesResult;
        if (value && typeof value === 'object' && 'getAudioMessages' in value) {
          // Direct response format
          result = value as GetAudioMessagesResult;
        } else if (
          value &&
          value.data &&
          typeof value.data === 'object' &&
          'getAudioMessages' in value.data
        ) {
          // Wrapped response format
          result = value.data as GetAudioMessagesResult;
        } else {
          throw new Error('Invalid response format from API');
        }
        const audioMessagesData = result.getAudioMessages;

        // Update state
        // Note: For chat UI, newest messages should be at bottom
        if (isLoadMore) {
          // Prepend older messages for load more (reverse scroll)
          // The API returns messages in descending order (newest first)
          // For load more, we're getting older messages, so we need to prepend them
          this.chatMessageList = [
            ...audioMessagesData.data.reverse(), // Reverse to get oldest first
            ...this.chatMessageList,
          ];
        } else {
          // Save audioId from the newest message (first in original response) for future use
          if (audioMessagesData.data.length > 0) {
            const newestMessage = audioMessagesData.data[0]; // First item is newest
            if (newestMessage.audio?.audioId) {
              this.currentAudioId = newestMessage.audio.audioId;
              this.currentAudioCreatedAt = newestMessage.audio.createdAt;
            }
          }
          // Replace messages for fresh load
          this.chatMessageList = audioMessagesData.data.reverse(); // Reverse to show newest at bottom
        }

        // Update paging info
        this.paging = audioMessagesData.paging;
        this.hasMore = audioMessagesData.paging.isNext;

        // this.defaultResponseMessage('文字起こし中です。しばらくお待ち下さい。');
        return {
          data: audioMessagesData.data,
          paging: audioMessagesData.paging,
          hasMore: this.hasMore,
        };
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      } finally {
        this.isLoading = false;
        this.loadingMore = false;
      }
    },

    /**
     * Load more messages (next page)
     */
    async loadMoreMessages() {
      if (!this.canLoadMore || !this.paging) {
        return null;
      }

      const nextPage = this.paging.page + 1;
      const currentLimit =
        this.paging.limit || AUDIO_MESSAGE_CONFIG.DEFAULT_PAGE_SIZE;
      return await this.fetchAudioMessages(nextPage, currentLimit, true);
    },

    /**
     * Refresh messages (reload first page)
     */
    async refreshMessages() {
      return await this.fetchAudioMessages(
        1,
        AUDIO_MESSAGE_CONFIG.DEFAULT_PAGE_SIZE,
        false
      );
    },

    /**
     * Initialize messages (load first page)
     */
    async initializeMessages() {
      this.resetStore();
      return await this.fetchAudioMessages(
        1,
        AUDIO_MESSAGE_CONFIG.DEFAULT_PAGE_SIZE,
        false
      );
    },

    /**
     * Add new message to the end of the list
     * Used when user sends a new message (newest messages at bottom)
     */
    addNewMessage(content: string, type: number) {
      const newMessage: AudioMessage = {
        audioMessageId: `temp-${Date.now()}`,
        content,
        type,
        createdAt: new Date().toISOString(),
      };

      this.chatMessageList.push(newMessage); // Add to end since newest are at bottom now

      // Update total count
      if (this.paging) {
        this.paging.totalCount += 1;
      }
    },
  },
});
