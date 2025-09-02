import { ref } from 'vue';
import type { UploadFile } from '../../utils/fileValidation';

/**
 * Composable for upload modal state management
 * Manages files, uploading state, progress
 */
export const useUploadModalState = () => {
  // State
  const selectedFiles = ref<UploadFile[]>([]);
  const isUploading = ref(false);
  const uploadProgress = ref(0);

  // Sync files with props
  const syncFiles = (newFiles: UploadFile[]) => {
    selectedFiles.value = [...newFiles];
  };

  // Reset upload states
  const resetUploadState = () => {
    isUploading.value = false;
    uploadProgress.value = 0;
  };

  // Set uploading state
  const setUploading = (uploading: boolean) => {
    isUploading.value = uploading;
    if (uploading) {
      uploadProgress.value = 0;
    }
  };

  // Update progress
  const updateProgress = (progress: number) => {
    uploadProgress.value = Math.round(progress);
  };

  return {
    // State
    selectedFiles,
    isUploading,
    uploadProgress,

    // Methods
    syncFiles,
    resetUploadState,
    setUploading,
    updateProgress,
  };
};
