<template>
  <div class="upload-modal" v-if="visible">
    <div class="upload-modal__backdrop" @click="handleBackdropClick">
      <div class="upload-modal__container" @click.stop>
        <!-- Header -->
        <div class="upload-modal__header">
          <h3 class="upload-modal__title" v-if="!isUploading">
            {{
              isUploading
                ? t('home.uploadModal.uploadTitle')
                : t('home.uploadModal.title')
            }}
          </h3>
        </div>

        <!-- File List -->
        <div class="upload-modal__file-list" v-if="!isUploading">
          <div
            v-for="(fileItem, index) in selectedFiles"
            :key="index"
            class="upload-modal__file-item"
            :class="{
              'upload-modal__file-item--selected': fileItem.selected,
              'upload-modal__file-item--disabled': isUploading,
            }"
          >
            <div class="upload-modal__file-info">
              <img
                src="/images/home/chat/icon_file.png"
                alt="File Icon"
                class="upload-modal__file-icon"
              />
              <span class="upload-modal__file-name">{{ fileItem.name }}</span>
            </div>
          </div>
        </div>

        <!-- Progress Section (shown during upload) -->
        <div v-if="isUploading" class="upload-modal__progress">
          <div class="upload-modal__progress-info">
            <span class="upload-modal__progress-text">{{
              t('home.uploadModal.uploading')
            }}</span>
            <span class="upload-modal__progress-percentage"
              >{{ uploadProgress }}%</span
            >
          </div>
          <div class="upload-modal__progress-bar-container">
            <div
              class="upload-modal__progress-bar"
              :style="{ width: uploadProgress + '%' }"
            ></div>
          </div>
        </div>

        <!-- Footer Buttons -->
        <div class="upload-modal__footer" v-if="!isUploading">
          <button class="upload-modal__cancel-btn" @click="handleCancel">
            {{ t('home.uploadModal.delete') }}
          </button>
          <button class="upload-modal__confirm-btn" @click="handleConfirm">
            {{ t('home.uploadModal.complete') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useUploadModalState } from '../../composables/audio_chat/useUploadModalState';
import { useFileOperations } from '../../composables/audio_chat/useFileOperations';
import { useModalAnimation } from '../../composables/audio_chat/useModalAnimation';
import { useFileUploadProcess } from '../../composables/audio_chat/useFileUploadProcess';
import type { UploadFile } from '../../utils/fileValidation';

// Composables
const { t } = useI18n();

// Define props
interface Props {
  visible?: boolean;
  files?: UploadFile[];
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  files: () => [],
});

// Define emits
const emit = defineEmits(['close', 'confirm', 'delete-file']);

// Upload Modal State Composable
const {
  selectedFiles,
  isUploading,
  uploadProgress,
  syncFiles,
  resetUploadState,
  setUploading,
  updateProgress,
} = useUploadModalState();

// File Operations Composable
const { handleCancel, validateFilesForUpload } = useFileOperations(
  selectedFiles,
  isUploading,
  emit
);

// Modal Animation Composable
const { handleBackdropClick } = useModalAnimation();

// File Upload Process Composable - now includes orchestration
const { processUpload } = useFileUploadProcess(
  selectedFiles,
  updateProgress,
  emit
);

// Watch for props.files changes and update selectedFiles
watch(
  () => props.files,
  (newFiles) => {
    syncFiles(newFiles);
  },
  { immediate: true }
);

// Main upload handler - simplified to just call orchestrator
const handleConfirm = async (): Promise<void> => {
  await processUpload(validateFilesForUpload, setUploading, resetUploadState);
};
</script>

<style scoped lang="scss">
.upload-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 1000;

  &__backdrop {
    width: 100%;
    height: 100%;
    background: rgba($black, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__container {
    background: $white;
    border-radius: 16px;
    border: 1px solid rgba($black, 0.1);
    box-shadow: 0 4px 4px 0 rgba($black, 0.25);
    padding: 20px;
    width: 100%;
    max-width: 400px;
    max-height: 80vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    transition: transform 0.1s ease;

    &--shake {
      animation: shake 0.6s ease-in-out;
    }
  }

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  &__title {
    font-size: 16px;
    font-weight: 600;
    color: $black;
    margin: 0;
  }

  &__close-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: opacity 0.2s ease;

    &:hover:not(:disabled) {
      opacity: 0.7;
    }

    &--disabled {
      cursor: not-allowed;
      opacity: 0.4;
    }
  }

  &__close-icon {
    width: 16px;
    height: 16px;
    object-fit: contain;
  }

  &__file-list {
    flex: 1;
    overflow-y: auto;
    margin-bottom: 20px;
  }

  &__file-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    background: $gray-100;
    border-radius: 10px;
    margin-bottom: 8px;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover:not(&--disabled) {
      background: $gray-200;
    }

    &--selected {
      background: $blue-100;
      border: 1px solid $blue-600;
    }

    &--disabled {
      cursor: not-allowed;
      opacity: 0.6;

      .upload-modal__file-name {
        color: $gray-500;
      }
    }
  }

  &__file-info {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: 1;
  }

  &__file-icon {
    width: 20px;
    height: 20px;
    object-fit: contain;
  }

  &__file-name {
    font-size: 14px;
    color: $black;
    font-weight: 400;
  }

  &__delete-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    transition: opacity 0.2s ease;

    &:hover:not(:disabled) {
      opacity: 0.7;
    }

    &--disabled {
      cursor: not-allowed;
      opacity: 0.3;
    }
  }

  &__trash-icon {
    width: 15px;
    height: 15px;
    object-fit: contain;
  }

  &__footer {
    display: flex;
    gap: 12px;
    justify-content: space-between;
  }

  &__cancel-btn {
    background: $gray-100;
    border: none;
    border-radius: 20px;
    padding: 8px 30px;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: $gray-300;
    }
  }

  &__confirm-btn {
    background: $gray-500;
    border: none;
    border-radius: 20px;
    padding: 8px 30px;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  &__progress {
    margin-bottom: 24px;
  }

  &__progress-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  &__progress-text {
    font-size: 14px;
    font-weight: 500;
  }

  &__progress-percentage {
    font-size: 14px;
    color: $blue-500;
    font-weight: 600;
  }

  &__progress-bar-container {
    width: 100%;
    height: 8px;
    background-color: $gray-200;
    border-radius: 4px;
    overflow: hidden;
  }

  &__progress-bar {
    height: 100%;
    background: linear-gradient(90deg, $blue-500 0%, $blue-400 100%);
    border-radius: 4px;
    transition: width 0.3s ease;
  }
}

// Shake animation keyframes
@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  10%,
  30%,
  50%,
  70%,
  90% {
    transform: translateX(-4px);
  }
  20%,
  40%,
  60%,
  80% {
    transform: translateX(4px);
  }
}
</style>
