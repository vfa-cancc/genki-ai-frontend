<template>
  <div class="chat-input">
    <div class="chat-input__container">
      <div class="chat-input__field-wrapper">
        <div class="chat-input__field-container">
          <q-input
            v-model="textInput"
            outlined
            type="textarea"
            autogrow
            :max-height="100"
            @keydown="handlePressEnterToSend"
            class="chat-input__field"
            ref="chatInput"
            :placeholder="t('home.chatInput.placeholder')"
          >
            <!-- Upload File & Search Icons inside input -->
            <template v-slot:append>
              <div
                class="chat-input__upload-icon"
                :class="{
                  'chat-input__upload-icon--disabled': isUploadDisabled,
                }"
              >
                <img
                  src="/images/home/chat/icon_upload_file.png"
                  alt="Upload File"
                  @click="handleUploadClick"
                />
              </div>
              <div
                class="chat-input__search-icon"
                :class="{
                  'chat-input__search-icon--disabled': !textInput.trim(),
                }"
              >
                <img
                  src="/images/home/chat/icon_search.png"
                  alt="Search"
                  @click="handleSearchClick"
                />
              </div>
            </template>
          </q-input>
        </div>
      </div>
      <div class="chat-input__actions">
        <div class="chat-input__question-btn" @click="handleQuestionClick">
          <span class="chat-input__question-text">?</span>
        </div>
      </div>
    </div>

    <!-- Upload Modal -->
    <AudioChatUploadModal
      :visible="showModal"
      :files="uploadedFiles"
      @close="closeModal"
      @confirm="handleUploadConfirmOverride"
      @delete-file="handleDeleteFileOverride"
    />

    <!-- Error Dialog -->
    <CustomDialog
      :visible="showErrorDialog"
      :description="errorMessage"
      description-color="#ef4444"
      :show-cancel-button="false"
      ok-text="OK"
      @ok="closeErrorDialog"
      @update:visible="closeErrorDialog"
    />

    <!-- Upload Success Dialog -->
    <CustomDialog
      :visible="showSuccessDialog"
      :description="t('home.upload.uploadSuccess')"
      description-color="#1173BC"
      :show-cancel-button="false"
      ok-text="OK"
      @ok="handleUploadSuccessConfirmOverride"
      @update:visible="closeSuccessDialog"
    />

    <!-- Hidden file input -->
    <input
      ref="fileInput"
      type="file"
      :accept="ALLOWED_EXTENSIONS.join(',')"
      style="display: none"
      @change="onFileSelected"
    />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { computed } from 'vue';
import { useFileUpload } from '../../composables/audio_chat/useFileUpload';
import { useChatUploadHandler } from '../../composables/audio_chat/useChatUploadHandler';
import { useChatInput } from '../../composables/audio_chat/useChatInput';
import { useAudioMessageStore } from '../../stores/audio_chat/audio_message_store';
import { MessageType } from '../../model/audio_chat/audioMessage';
import { ALLOWED_EXTENSIONS } from '../../utils/fileValidation';
import AudioChatUploadModal from './AudioChatUploadModal.vue';
import CustomDialog from '../others/CustomDialog.vue';

// Composables
const { t } = useI18n();
const chatMessageStore = useAudioMessageStore();

// Chat input composable (handles input and send message)
const { textInput, chatInput, handlePressEnterToSend, handleSearchClick } =
  useChatInput();

// Check if upload should be disabled (when there's a DEFAULT_BOT message)
const isUploadDisabled = computed(() => {
  return chatMessageStore.chatMessageList.some(
    (message) => message.type === MessageType.DEFAULT_BOT
  );
});

// Upload modal composable (shared logic with AudioChatEmpty)
const {
  fileInput,
  showModal,
  uploadedFiles,
  showErrorDialog,
  errorMessage,
  showSuccessDialog,
  triggerFileSelect,
  onFileSelected,
  handleUploadConfirm,
  handleUploadSuccessConfirm,
  handleDeleteFile,
  closeModal,
  closeErrorDialog,
  closeSuccessDialog,
} = useFileUpload();

// Unified chat upload handler - don't refetch all messages when adding to existing chat
const { handleFileUploadSuccess } = useChatUploadHandler(false);

// Methods
const handleUploadClick = (): void => {
  // Don't trigger file select if upload is disabled
  if (isUploadDisabled.value) {
    return;
  }
  triggerFileSelect();
};

const handleUploadConfirmOverride = async (): Promise<void> => {
  await handleUploadConfirm();
};

const handleUploadSuccessConfirmOverride = async (): Promise<void> => {
  try {
    await handleUploadSuccessConfirm();
    await handleFileUploadSuccess();
  } catch (error) {}
};

// Handle file deletion from modal
const handleDeleteFileOverride = (index: number): void => {
  handleDeleteFile(index);
};

const handleQuestionClick = (): void => {
  // TODO: Implement question functionality
};
</script>

<style lang="scss">
.chat-input {
  padding: 16px 20px;
  background: white;

  &__container {
    display: flex;
    align-items: center;
  }

  &__field-wrapper {
    width: 100%;
    margin-right: 16px;
  }

  &__field-container {
    width: 100%;
  }

  &__upload-icon {
    margin-right: 8px;
    display: flex;
    align-items: center;
    height: 100%;

    img {
      width: 32px;
      height: 32px;
      cursor: pointer;
      transition: opacity 0.2s ease;

      &:hover {
        opacity: 0.7;
      }
    }

    // Modifier: disabled state
    &--disabled {
      img {
        opacity: 0.3;
        cursor: not-allowed;

        &:hover {
          opacity: 0.3; // Override hover effect when disabled
        }
      }
    }
  }

  &__search-icon {
    margin-right: 10px;
    display: flex;
    align-items: center;
    height: 100%;

    img {
      width: 32px;
      height: 32px;
      cursor: pointer;
      transition: opacity 0.2s ease;

      &:hover {
        opacity: 0.7;
      }
    }

    // Modifier: disabled state
    &--disabled {
      img {
        opacity: 0.3;
        cursor: not-allowed;

        &:hover {
          opacity: 0.3; // Override hover effect when disabled
        }
      }
    }
  }

  &__actions {
    display: flex;
    height: 100%;
    justify-content: center;
    align-items: flex-end;
  }

  &__question-btn {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    border: 1px solid rgba($black, 0.3);
    background-color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 4px 4px rgba($black, 0.25);
    transition: all 0.2s ease;

    &:hover {
      opacity: 0.8;
      transform: translateY(-1px);
    }

    &:active {
      transform: translateY(0);
    }
  }

  &__question-text {
    font-size: 16px;
    font-weight: bold;
    color: rgba($black, 0.5);
    line-height: 1;
  }

  // Input field styling without Quasar deep selectors
  &__field {
    .q-field__control {
      border-radius: 50px !important;
      display: flex;
      align-items: center;
    }

    .q-field__native {
      padding: 12px 16px;
      min-height: 44px;
      display: flex;
      align-items: center;
    }

    .q-field__input {
      text-align: left;
    }

    .q-placeholder {
      text-align: left;
    }

    textarea {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      text-align: left;
      vertical-align: middle;
      overflow-y: hidden !important;
      overflow-x: hidden !important;
    }

    &.q-field--outlined {
      .q-field__control {
        border-radius: 50px !important;

        &:before {
          border-color: rgba($black, 0.7) !important;
          border-width: 1px !important;
          border-radius: 50px !important;
        }

        &:hover:before {
          border-color: rgba($black, 0.7) !important;
          border-width: 1px !important;
          border-radius: 50px !important;
        }

        &:after {
          border-color: rgba($black, 0.7) !important;
          border-width: 1px !important;
          border-radius: 50px !important;
        }

        &:focus-within:after {
          border-color: rgba($black, 0.7) !important;
          border-width: 1px !important;
          border-radius: 50px !important;
        }
      }

      .q-field__native {
        display: flex !important;
        align-items: center !important;
      }

      .q-field__input {
        line-height: normal !important;
      }

      .q-field__append {
        display: flex !important;
        align-items: center !important;
        height: 100% !important;
      }
    }
  }
}
</style>
