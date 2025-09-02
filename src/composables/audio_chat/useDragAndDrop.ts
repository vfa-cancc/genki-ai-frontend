import { ref } from 'vue';

/**
 * Composable for drag and drop functionality
 */
export const useDragAndDrop = (onFilesDropped: (files: File[]) => void) => {
  const isDragging = ref(false);
  const dragCounter = ref(0);

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
  };

  const handleDragEnter = (e: DragEvent) => {
    e.preventDefault();
    dragCounter.value++;
    isDragging.value = true;
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    dragCounter.value--;
    if (dragCounter.value === 0) {
      isDragging.value = false;
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    isDragging.value = false;
    dragCounter.value = 0;

    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      const fileArray = Array.from(files);
      onFilesDropped(fileArray);
    }
  };

  const resetDragState = () => {
    isDragging.value = false;
    dragCounter.value = 0;
  };

  return {
    isDragging,
    handleDragOver,
    handleDragEnter,
    handleDragLeave,
    handleDrop,
    resetDragState,
  };
};
