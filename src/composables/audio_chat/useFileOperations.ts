import { type Ref } from 'vue';
import type { UploadFile } from '../../utils/fileValidation';

/**
 * Composable for file operations in upload modal
 * Handles select, delete, cancel operations
 */
export const useFileOperations = (
  selectedFiles: Ref<UploadFile[]>,
  isUploading: Ref<boolean>,
  emit: (event: 'close' | 'confirm' | 'delete-file', ...args: unknown[]) => void
) => {
  // Select/deselect file
  const selectFile = (index: number): void => {
    if (isUploading.value) {
      return;
    }
    if (selectedFiles.value[index]) {
      selectedFiles.value[index].selected =
        !selectedFiles.value[index].selected;
    }
  };

  // Delete file from list
  const deleteFile = (index: number): void => {
    if (isUploading.value) {
      return;
    }
    selectedFiles.value.splice(index, 1);
    emit('delete-file', index);
  };

  // Cancel upload modal
  const handleCancel = (): void => {
    if (isUploading.value) {
      return;
    }
    selectedFiles.value = [];
    emit('close');
  };

  // Validate if files are ready for upload
  const validateFilesForUpload = (): boolean => {
    if (selectedFiles.value.length === 0) {
      return false;
    }
    return true;
  };

  return {
    selectFile,
    deleteFile,
    handleCancel,
    validateFilesForUpload,
  };
};
