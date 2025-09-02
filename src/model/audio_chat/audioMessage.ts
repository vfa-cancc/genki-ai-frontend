// Audio Message Types

// Audio file information
export interface Audio {
  audioId: string;
  fileName: string;
  createdAt: string;
}

// Message type enum
export enum MessageType {
  AI_BOT = 0, // Bot response
  USER = 1, // User question
  TRANSCRIPT = 2, // Transcript message
  FILE = 3, // File message
  DEFAULT_USER = 4, // Default user question
  DEFAULT_BOT = 5, // Default bot response
}

export enum FILE_PROCESS_STATUS {
  PENDING = 0,
  PROCESSING = 1,
  COMPLETED = 2,
  FAILED = 3,
}

export interface AudioMessage {
  audioMessageId: string;
  content: string;
  type: number; // 0 = bot response, 1 = user question
  createdAt: string;
  audio?: Audio; // Optional audio file information
}

export interface AudioMessagePaging {
  limit: number;
  offset: number;
  page: number;
  totalCount: number;
  isNext: boolean;
  isPrev: boolean;
  orders: string[] | null;
  filters: Record<string, unknown> | null;
}

export interface AudioMessagesResponse {
  data: AudioMessage[];
  paging: AudioMessagePaging;
}

export interface GetAudioMessagesResult {
  getAudioMessages: AudioMessagesResponse;
}

// Paging parameters for requests
export interface AudioMessagePagingParams {
  limit: number;
  page: number;
  offset: number;
}

// Constants
export const AUDIO_MESSAGE_CONFIG = {
  DEFAULT_PAGE_SIZE: 20,
  DEFAULT_PAGE: 1,
  MAX_PAGE_SIZE: 100,
  MIN_PAGE_SIZE: 10,
};

// Helper function to calculate offset
export const calculateOffset = (
  page: number,
  limit: number = AUDIO_MESSAGE_CONFIG.DEFAULT_PAGE_SIZE
): number => {
  return (page - 1) * limit;
};

// Helper function to create paging params
export const createAudioMessagePagingParams = (
  page = 1,
  limit = AUDIO_MESSAGE_CONFIG.DEFAULT_PAGE_SIZE
): AudioMessagePagingParams => {
  return {
    limit,
    page,
    offset: calculateOffset(page, limit),
  };
};

// Helper to convert AudioMessage to AudioMessage format (for consistency)
export const audioMessageToChatMessage = (
  audioMessage: AudioMessage
): AudioMessage => ({
  audioMessageId: audioMessage.audioMessageId,
  type: audioMessage.type, // Keep as number (0 or 1)
  content: audioMessage.content,
  createdAt: audioMessage.createdAt,
});

// SendAudioMessage API Types
export interface SendAudioMessageParams {
  /** The user's input message/question */
  input: string;
  /** Unique identifier for the audio message */
  audioId: string;
}

export interface SendAudioMessageResponse {
  sendAudioMessage: {
    data: {
      /** Boolean indicating if the message was sent successfully */
      result: boolean;
    };
  };
}

// OnMessages Subscription Types - Multi-type support
export enum SubscriptionMessageType {
  MASTER_FILE_MESSAGE = 0,
  MASTER_FILE_PROCESSING = 1,
  WEB_MESSAGE = 2,
  AUDIO_MESSAGE = 3,
  AUDIO_PROCESSING = 4,
  STREAM_MESSAGE = 5,
}

// Base subscription data interface
export interface BaseSubscriptionData {
  [key: string]: unknown;
}

// Type 0: Master File Message Data
export type MasterFileMessageData = BaseSubscriptionData;

// Type 1: Master File Processing Data
export type MasterFileProcessingData = BaseSubscriptionData;

// Type 2: Web Message Data
export interface WebMessageData extends BaseSubscriptionData {
  id: string;
  content: string;
}

// Type 3: Audio Message Data
export interface AudioMessageData extends BaseSubscriptionData {
  audioMessageId: string;
  content: string;
  type: number;
  audio: {
    audioId: string;
    fileName: string;
    createdAt: string;
  };
}

// Type 4: Audio Processing Data
export interface AudioProcessingData extends BaseSubscriptionData {
  audioId: string;
  status: number;
}

// Union type for all possible data structures
export type SubscriptionData =
  | MasterFileMessageData
  | MasterFileProcessingData
  | WebMessageData
  | AudioMessageData
  | AudioProcessingData;

export interface OnMessagesPayload {
  /** Message type */
  type: SubscriptionMessageType;
  /** Message data - structure depends on type */
  data: SubscriptionData;
}

export interface OnMessagesResponse {
  onMessages: {
    data: OnMessagesPayload;
  };
}
