<template>
  <!-- MESSAGE QUESTION -->
  <div
    class="chat-message chat-message--question"
    v-if="message.type === MessageType.USER"
  >
    <div class="chat-message__container">
      <!-- <div v-if="message.createdAt" class="chat-message__time">
        {{ formatTime(message.createdAt) }}
      </div> -->
      <div class="chat-message__bubble chat-message__bubble--question">
        <span class="chat-message__content">
          {{ message.content }}
        </span>
      </div>
    </div>
  </div>

  <!-- FILE MESSAGE -->
  <div
    class="chat-message chat-message--question"
    v-if="message.type === MessageType.FILE"
  >
    <div class="chat-message__container">
      <div class="chat-message__bubble chat-message__bubble--question">
        <div class="chat-message__file-container">
          <div class="chat-message__file-row">
            <img
              src="/images/home/chat/icon_file.png"
              alt="File"
              class="chat-message__file-icon"
            />
            <span class="chat-message__file-name">{{
              message.audio?.fileName
            }}</span>
          </div>
          <div class="chat-message__file-text">
            {{ message.content }}
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- MESSAGE ANSWER -->
  <div
    class="chat-message chat-message--answer"
    v-if="
      message.type === MessageType.AI_BOT ||
      message.type === MessageType.TRANSCRIPT ||
      message.type === MessageType.DEFAULT_BOT
    "
  >
    <div class="chat-message__answer-container">
      <div
        class="chat-message__bubble chat-message__bubble--answer"
        :class="{
          'chat-message__bubble--default-bot':
            message.type === MessageType.DEFAULT_BOT && message.content === '',
        }"
      >
        <div
          class="chat-message__content"
          v-if="message.content !== '' && message.type === MessageType.AI_BOT"
          v-html="formatResponse(message.content)"
        ></div>
        <div
          class="chat-message__content"
          v-else-if="
            message.content !== '' && message.type === MessageType.TRANSCRIPT
          "
        >
          {{ t('home.chatMessage.transcriptStart') }}<br />
          <span v-html="formatResponse(message.content)"></span><br />
          {{ t('home.chatMessage.transcriptEnd') }}<br />
          {{ t('home.chatMessage.helpQuestion') }}
        </div>
        <div
          class="chat-message__content chat-message__content--typing"
          v-else-if="
            message.type === MessageType.DEFAULT_BOT && message.content === ''
          "
        >
          <span class="typing-dots"></span>
        </div>
        <div
          class="chat-message__content chat-message__content--typing"
          v-else-if="
            message.type === MessageType.DEFAULT_BOT && message.content !== ''
          "
        >
          <span class="typing-text">{{
            message.content === '-1'
              ? t('home.processing.transcribing')
              : message.content
          }}</span>
          <span class="typing-dots"></span>
        </div>
      </div>

      <!-- Action Buttons -->
      <div
        class="chat-message__actions"
        v-if="message.type !== MessageType.DEFAULT_BOT"
      >
        <div class="chat-message__action-item" @click="handleAction('copy')">
          <img
            src="/images/home/chat/icon_copy.png"
            alt="Copy"
            class="chat-message__action-icon"
          />
          <span class="chat-message__action-text">{{
            t('home.chatMessage.copy')
          }}</span>
        </div>
        <div class="chat-message__action-item" @click="handleAction('like')">
          <img
            src="/images/home/chat/icon_like.png"
            alt="Like"
            class="chat-message__action-icon"
          />
          <span class="chat-message__action-text">{{
            t('home.chatMessage.helpful')
          }}</span>
        </div>
        <div class="chat-message__action-item" @click="handleAction('dislike')">
          <img
            src="/images/home/chat/icon_dislike.png"
            alt="Dislike"
            class="chat-message__action-icon"
          />
          <span class="chat-message__action-text">{{
            t('home.chatMessage.notHelpful')
          }}</span>
        </div>
        <div
          class="chat-message__action-item"
          @click="handleAction('download')"
        >
          <img
            src="/images/home/chat/icon_download.png"
            alt="Download"
            class="chat-message__action-icon"
          />
          <span class="chat-message__action-text">{{
            t('home.chatMessage.download')
          }}</span>
        </div>
        <div class="chat-message__action-item" @click="handleAction('retry')">
          <img
            src="/images/home/chat/icon_retry.png"
            alt="Retry"
            class="chat-message__action-icon"
          />
          <span class="chat-message__action-text">{{
            t('home.chatMessage.retry')
          }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useMessageFormatting } from '../../composables/audio_chat/useMessageFormatting';
import { useMessageActions } from '../../composables/audio_chat/useMessageActions';
import { AudioMessage, MessageType } from '../../model/audio_chat/audioMessage';

// Composables
const { t } = useI18n();
const { formatResponse } = useMessageFormatting();
const { handleAction } = useMessageActions();

// Define props
interface Props {
  message: AudioMessage;
}

defineProps<Props>();
</script>

<style scoped lang="scss">
.chat-message {
  position: relative;
  margin: 0 20px;

  &--question {
    display: flex;
    justify-content: flex-end;
  }

  &--answer {
    display: flex;
    justify-content: flex-start;
  }

  &__container {
    display: flex;
    flex-direction: column;
  }

  &__answer-container {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__time {
    font-size: 0.75rem;
    color: $gray-850;
    padding-right: 0.25rem;
    text-align: right;
    margin-bottom: 4px;
  }

  &__bubble {
    max-width: 600px;
    gap: 5px;
    flex-shrink: 0;
    margin-bottom: 0.5rem;
    border-radius: 30px;
    padding: 12px 24px 12px 24px;

    &--question {
      background: $gray-500;
    }

    &--answer {
      background: $gray-100;
    }

    &--default-bot {
      padding: 2px 24px 12px 24px;
    }
  }

  &__content {
    white-space: pre-line;
    line-height: 2;
    color: $black;
    font-size: 15px;
    font-weight: 400;

    :deep(a) {
      color: $blue-600;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }

    :deep(strong) {
      font-weight: 600;
    }

    &--typing {
      display: flex;
      align-items: center;
      gap: 4px;

      .typing-text {
        color: $black;
        font-weight: 400;
      }

      .typing-dots {
        color: $black;
        font-weight: 400;
        font-size: 20px;
        animation: dotsAnimation 2s ease-in-out infinite;
        min-width: 20px;
      }

      .typing-dots::after {
        content: '.';
        animation: dotsAnimation 2s ease-in-out infinite;
      }
    }
  }

  &__actions {
    display: flex;
    gap: 12px;
    background: $gray-100;
    border-radius: 50px;
    padding: 12px 20px;
    align-items: center;
    justify-content: flex-start;
    align-self: flex-end;
    width: fit-content;
  }

  &__action-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    cursor: pointer;
    transition: opacity 0.2s ease;

    &:hover {
      opacity: 0.7;
    }
  }

  &__action-icon {
    width: 12px;
    height: 12px;
    object-fit: contain;
  }

  &__action-text {
    font-size: 10px;
    color: $black;
    opacity: 0.5;
    text-align: center;
  }

  &__file-container {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__file-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__file-icon {
    width: 20px;
    height: 20px;
    object-fit: contain;
    flex-shrink: 0;
  }

  &__file-name {
    font-size: 14px;
    font-weight: 400;
    color: $black;
    word-break: break-word;
  }

  &__file-text {
    font-size: 14px;
    color: $black;
    line-height: 1.4;
  }
}

@keyframes dotsAnimation {
  0%,
  25% {
    content: '.';
  }
  26%,
  50% {
    content: '..';
  }
  51%,
  75% {
    content: '...';
  }
  76%,
  100% {
    content: '...';
  }
}
</style>
