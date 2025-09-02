import { type Ref } from 'vue';
import { useSummaryFilesStore } from '../../stores/audio_chat/summary_files_store';
import { hashFile } from '../../utils/file';
import type { UploadFile } from '../../utils/fileValidation';
import { useFileUpload } from './useFileUpload';

/**
 * Composable for file upload process
 * Handles core upload logic: hash → sign URL → upload → create record
 */
export const useFileUploadProcess = (
  selectedFiles: Ref<UploadFile[]>,
  updateProgress: (progress: number) => void,
  emit: (event: 'close' | 'confirm' | 'delete-file', ...args: unknown[]) => void
) => {
  const summaryFilesStore = useSummaryFilesStore();
  const { getAudioDuration } = useFileUpload();

  // Process single file upload
  const processSingleFile = async (
    fileItem: UploadFile,
    fileIndex: number,
    totalFiles: number
  ) => {
    const file = fileItem.file;
    // Generate file hash
    const hashStr = (await hashFile(file)) as string;

    // Get signed URL for upload
    const signedUrlResult = await summaryFilesStore.getSignedUrl({
      fileName: file.name,
    });

    // // Upload file with progress tracking
    await summaryFilesStore.uploadFile({
      file,
      url: signedUrlResult.url as string,
      onProgress: (fileProgress: number) => {
        // Calculate overall progress: completed files + current file progress
        const completedFilesProgress = (fileIndex / totalFiles) * 100;
        const currentFileProgress = fileProgress / totalFiles;
        const totalProgress = Math.min(
          completedFilesProgress + currentFileProgress,
          100
        );
        updateProgress(totalProgress);
      },
    });

    // Create file record after successful upload using uploadAudio
    // Convert video/mp4 to audio/mp4 for the request
    const mimeType = file.type === 'video/mp4' ? 'audio/mp4' : file.type;

    // Get actual file duration and round up to integer
    const fileDuration = Math.ceil(await getAudioDuration());

    const uploadedAudioData = await summaryFilesStore.uploadAudio({
      fileName: file.name,
      fileSize: file.size,
      mimeType: mimeType,
      key: signedUrlResult.key as string,
      hashFile: hashStr,
      fileDuration: fileDuration,
    });

    // Update progress after completing file
    updateProgress(((fileIndex + 1) / totalFiles) * 100);

    return uploadedAudioData;
  };

  // Main upload process
  const executeUpload = async (): Promise<void> => {
    const totalFiles = selectedFiles.value.length;
    const results: unknown[] = [];

    // Process files sequentially to show accurate progress
    for (let i = 0; i < selectedFiles.value.length; i++) {
      const fileItem = selectedFiles.value[i];
      const result = await processSingleFile(fileItem, i, totalFiles);
      results.push(result);
    }

    // Emit confirm event with the results
    emit('confirm', results as never);
  };

  // Handle upload error
  const handleUploadError = (error: unknown, resetUploadState: () => void) => {
    // Reset states on error
    resetUploadState();
  };

  // Complete upload process with orchestration and error handling
  const processUpload = async (
    validateFilesForUpload: () => boolean,
    setUploading: (isUploading: boolean) => void,
    resetUploadState: () => void
  ): Promise<void> => {
    // Validate files first
    if (!validateFilesForUpload()) {
      return;
    }

    // Start upload process
    setUploading(true);

    try {
      // Execute upload process
      await executeUpload();
      resetUploadState();
    } catch (error) {
      // Handle upload error
      handleUploadError(error, resetUploadState);
    }
  };

  return {
    processSingleFile,
    executeUpload,
    handleUploadError,
    processUpload,
  };
};
