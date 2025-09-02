import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  validateFile,
  createUploadFile,
  type UploadFile,
} from '../../utils/fileValidation';

// Singleton instance to ensure all components use the same file state
let fileUploadInstance: ReturnType<typeof createFileUpload> | null = null;

const createFileUpload = () => {
  const { t } = useI18n();

  // Reactive data
  const showModal = ref(false);
  const uploadedFiles = ref<UploadFile[]>([]);
  const showErrorDialog = ref(false);
  const errorMessage = ref('');
  const showSuccessDialog = ref(false);

  // File input ref
  const fileInput = ref<HTMLInputElement | null>(null);

  // Methods
  const handleFileSelect = (fileInput: HTMLInputElement | null) => {
    if (fileInput) {
      fileInput.click();
    }
  };

  // Trigger file selection
  const triggerFileSelect = () => {
    if (fileInput.value) {
      fileInput.value.click();
    }
  };

  const showError = (errorKey: string) => {
    errorMessage.value = t(errorKey);
    showErrorDialog.value = true;
  };

  const closeErrorDialog = () => {
    showErrorDialog.value = false;
    errorMessage.value = '';
  };

  const showUploadSuccessDialog = () => {
    showSuccessDialog.value = true;
  };

  const closeSuccessDialog = () => {
    showSuccessDialog.value = false;
  };

  const validateAndAddFile = (file: File): boolean => {
    // Validate file
    const validation = validateFile(file);
    if (!validation.isValid) {
      if (validation.error) {
        showError(validation.error);
      }
      return false;
    }

    // Add file to uploaded files array
    const uploadFile = createUploadFile(file);
    uploadedFiles.value = [uploadFile];
    showModal.value = true;

    return true;
  };

  const onFileSelected = (event: Event): boolean => {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];

    if (file) {
      const success = validateAndAddFile(file);
      // Reset file input
      target.value = '';
      return success;
    }
    return false;
  };

  const closeModal = () => {
    showModal.value = false;
  };

  // Handle upload confirmation from modal
  const handleUploadConfirm = async () => {
    try {
      closeModal();

      // Show success dialog immediately
      showSuccessDialog.value = true;
    } catch (error) {
      // Handle error silently
    }
  };

  // Handle success dialog confirmation
  const handleUploadSuccessConfirm = async () => {
    try {
      closeSuccessDialog();
    } catch (error) {}
  };

  // Handle file deletion from modal
  const handleDeleteFile = (index: number) => {
    uploadedFiles.value.splice(index, 1);

    // Close modal if no files left
    if (uploadedFiles.value.length === 0) {
      closeModal();
    }
  };

  const simulateUpload = async (): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    // Show success dialog after upload complete
    showUploadSuccessDialog();
  };

  // Function to calculate file duration
  const calculateFileDuration = (file: File): Promise<number> => {
    return new Promise((resolve) => {
      const fileURL = URL.createObjectURL(file);

      // Check if it's an audio file
      if (file.type.startsWith('audio/')) {
        const audio = new Audio(fileURL);
        audio.addEventListener('loadedmetadata', () => {
          URL.revokeObjectURL(fileURL);
          resolve(audio.duration || 0);
        });
        audio.addEventListener('error', () => {
          URL.revokeObjectURL(fileURL);
          resolve(0);
        });
      }
      // Check if it's a video file
      else if (file.type.startsWith('video/')) {
        const video = document.createElement('video');
        video.addEventListener('loadedmetadata', () => {
          URL.revokeObjectURL(fileURL);
          resolve(video.duration || 0);
        });
        video.addEventListener('error', () => {
          URL.revokeObjectURL(fileURL);
          resolve(0);
        });
        video.src = fileURL;
      }
      // If it's neither audio nor video
      else {
        URL.revokeObjectURL(fileURL);
        resolve(0);
      }
    });
  };

  // Function to format duration in minutes and seconds
  const formatDuration = (duration: number): string => {
    if (duration === 0) return '0分 0秒';

    const minutes = Math.floor(duration / 60);
    const seconds = Math.floor(duration % 60);

    return `${minutes}分 ${seconds}秒`;
  };

  // Function to calculate and log duration for UploadFile
  const calculateAndLogDuration = async (
    uploadFile: UploadFile
  ): Promise<number> => {
    const duration = await calculateFileDuration(uploadFile.file);
    return duration;
  };

  // Function to get video duration from uploaded files
  const getAudioDuration = async (): Promise<number> => {
    try {
      if (uploadedFiles.value && uploadedFiles.value.length > 0) {
        const firstFile = uploadedFiles.value[0];
        // UploadFile always has .file property
        const file = firstFile.file;

        if (file instanceof File) {
          const duration = Math.ceil(await calculateFileDuration(file));
          return duration;
        }
      }
      return 0;
    } catch (error) {
      console.error('Error calculating video duration:', error);
      return 0;
    }
  };

  // Function to get video duration message for chat
  const getAudioDurationMessage = async (): Promise<string> => {
    try {
      if (uploadedFiles.value && uploadedFiles.value.length > 0) {
        const firstFile = uploadedFiles.value[0];
        const file = firstFile.file;

        if (file instanceof File) {
          const duration = await calculateFileDuration(file);
          if (duration > 0) {
            const message = `${t(
              'home.processing.uploadCompleted'
            )}（${formatDuration(duration)}）`;
            return message;
          }
        }
      }
      return '';
    } catch (error) {
      return '';
    }
  };

  // Get file name from uploaded files
  const getFileName = (): string => {
    try {
      if (uploadedFiles.value && uploadedFiles.value.length > 0) {
        const fileName = uploadedFiles.value[0].file.name;
        return fileName;
      }
      return '';
    } catch (error) {
      return '';
    }
  };

  return {
    // File input
    fileInput,

    // Reactive data
    showModal,
    uploadedFiles,
    showErrorDialog,
    errorMessage,
    showSuccessDialog,

    // Methods
    handleFileSelect,
    triggerFileSelect,
    onFileSelected,
    validateAndAddFile,
    closeModal,
    closeErrorDialog,
    showUploadSuccessDialog,
    closeSuccessDialog,
    simulateUpload,

    // Upload modal methods
    handleUploadConfirm,
    handleUploadSuccessConfirm,
    handleDeleteFile,

    // Duration methods
    calculateFileDuration,
    formatDuration,
    calculateAndLogDuration,
    getAudioDuration,
    getAudioDurationMessage,

    // File info methods
    getFileName,
  };
};

/**
 * Composable for file upload functionality and upload modal handling
 * Uses singleton pattern to ensure consistent state across all components
 * Combines file upload, modal management, and file info retrieval
 */
export const useFileUpload = () => {
  if (!fileUploadInstance) {
    fileUploadInstance = createFileUpload();
  }
  return fileUploadInstance;
};
