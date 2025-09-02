<template>
  <div class="chat-empty">
    <!-- <div class="chat-empty__logo">
      <div class="chat-empty__logo-icon">
        <img src="/images/home/chat/icon_app.png" alt="Company Logo" />
      </div>
    </div> -->

    <div class="chat-empty__upload-wrapper">
      <div
        class="chat-empty__upload-section"
        :class="{ 'chat-empty__upload-section--dragging': isDragging }"
        @dragover.prevent="handleDragOver"
        @dragenter.prevent="handleDragEnter"
        @dragleave.prevent="handleDragLeave"
        @drop.prevent="handleDrop"
      >
        <div class="chat-empty__upload-container">
          <!-- Upload Icon -->
          <div class="chat-empty__upload-icon">
            <img src="/images/home/chat/icon_upload-1.png" alt="Upload Icon" />
          </div>

          <!-- Upload Text -->
          <div class="chat-empty__upload-text">
            {{ t('home.upload.dragText') }}
          </div>
          <!-- File Select Button -->
          <button class="chat-empty__file-select-btn" @click="handleFileSelect">
            {{ t('home.upload.selectButton') }}
          </button>

          <!-- Hidden file input -->
          <input
            ref="fileInput"
            type="file"
            :accept="ALLOWED_EXTENSIONS.join(',')"
            style="display: none"
            @change="onFileSelected"
          />
        </div>

        <!-- File Info Row -->
        <div class="chat-empty__file-info-row">
          <div class="chat-empty__file-limit">
            {{ t('home.upload.fileLimit') }}
          </div>
          <div class="chat-empty__auto-delete-info">
            {{ t('home.upload.autoDeleteInfo') }}
          </div>
          <div class="chat-empty__file-size-limit">
            {{ t('home.upload.sizeLimit') }}
          </div>
        </div>
      </div>
    </div>

    <!-- Upload Success Modal -->
    <AudioChatUploadModal
      :visible="showModal"
      :files="uploadedFiles"
      @close="closeModal"
      @confirm="handleConfirm"
      @delete-file="handleDeleteFile"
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

    <!-- Copyright Text -->
    <div class="chat-empty__copyright">
      {{ t('common.copyright') }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useFileUpload } from '../../composables/audio_chat/useFileUpload';
import { useDragAndDrop } from '../../composables/audio_chat/useDragAndDrop';
import { ALLOWED_EXTENSIONS } from '../../utils/fileValidation';
import AudioChatUploadModal from './AudioChatUploadModal.vue';
import CustomDialog from '../others/CustomDialog.vue';
import { onUnmounted } from 'vue';

// Composables
const { t } = useI18n();

// Define emits
const emit = defineEmits(['file-select', 'file-upload', 'upload-success']);

// Upload modal composable (logic chung)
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

// Drag & Drop composable (for AudioChatEmpty only)
const handleDroppedFiles = (files: File[]) => {
  files.forEach((file) => {
    // Create mock event to reuse onFileSelected logic
    const mockEvent = {
      target: { files: [file] },
    } as unknown as Event;
    onFileSelected(mockEvent);
  });
};

const {
  isDragging,
  handleDragOver,
  handleDragEnter,
  handleDragLeave,
  handleDrop,
} = useDragAndDrop(handleDroppedFiles);

// Methods
const handleFileSelect = () => {
  triggerFileSelect();
};

const handleConfirm = async (): Promise<void> => {
  await handleUploadConfirm();
};

const handleUploadSuccessConfirmOverride = async () => {
  await handleUploadSuccessConfirm();
  emit('upload-success');
};

onUnmounted(() => {
  showModal.value = false;
});
</script>

<style scoped lang="scss">
/* Import Quasar variables */
@import 'src/css/quasar.variables.scss';

// Block: chat-empty
.chat-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  margin-bottom: 10vh;

  // Element: logo
  &__logo {
    text-align: center;
    margin-bottom: 30px;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  // Element: logo icon
  &__logo-icon {
    width: 90%;
    height: 90%;
    display: flex;
    justify-content: center;
    align-items: center;

    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  }

  // Element: upload wrapper
  &__upload-wrapper {
    background: $gray-100;
    border-radius: 20px;
    padding: 50px 24px 20px 24px;
    max-width: 700px;
    width: 100%;
  }

  // Element: upload section
  &__upload-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    position: relative;
    transition: all 0.3s ease;

    // Modifier: dragging state
    &--dragging {
      transform: scale(1.02);

      .chat-empty__upload-container {
        border: 2px dashed $blue-500;
        background: rgba($blue-50, 0.8);
      }
    }
  }

  // Element: upload container
  &__upload-container {
    background: $white;
    border-radius: 20px;
    padding: 20px;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    border: 2px dashed $blue-500;
    transition: all 0.3s ease;
  }

  // Element: upload icon
  &__upload-icon {
    margin-bottom: 16px;

    img {
      width: 72px;
      height: 72px;
      object-fit: contain;
    }
  }

  // Element: upload text
  &__upload-text {
    font-size: 16px;
    font-weight: 400;
    color: $black;
    white-space: pre-line;
    margin-bottom: 16px;
  }

  // Element: or text
  &__or-text {
    font-size: 16px;
    font-weight: 400;
    color: $black;
    margin-bottom: 16px;
  }

  // Element: file select button
  &__file-select-btn {
    background: $white;
    color: $blue-500;
    border: 1px solid $blue-500;
    border-radius: 6px;
    padding: 8px 30px;
    font-size: 12px;
    font-weight: 400;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: $blue-50;
    }
  }

  // Element: file info row
  &__file-info-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    margin-top: 16px;
    gap: 8px;
  }

  // Element: file limit
  &__file-limit {
    font-size: 12px;
    font-weight: 400;
    color: $black;
    opacity: 0.5;
    white-space: pre-line; // Allow line breaks from \n
  }

  // Element: auto delete info
  &__auto-delete-info {
    font-size: 12px;
    font-weight: 400;
    color: $black;
    opacity: 0.5;
  }

  // Element: file size limit
  &__file-size-limit {
    font-size: 12px;
    font-weight: 400;
    color: $black;
    opacity: 0.5;
  }

  // Element: copyright
  &__copyright {
    position: fixed;
    bottom: 16px;
    right: 16px;
    font-size: 12px;
    font-weight: 400;
    color: $black;
    opacity: 0.8;
    pointer-events: none;
  }
}
</style>
