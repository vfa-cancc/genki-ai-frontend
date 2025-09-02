/**
 * Composable for modal animations
 * Handles shake effect and other visual feedback
 */
export const useModalAnimation = () => {
  // Handle backdrop click with shake animation
  const handleBackdropClick = (): void => {
    // Optional: Add visual feedback (shake animation)
    const container = document.querySelector('.upload-modal__container');
    if (container) {
      container.classList.add('upload-modal__container--shake');
      setTimeout(() => {
        container.classList.remove('upload-modal__container--shake');
      }, 600);
    }
  };

  // Add shake effect to any element
  const addShakeEffect = (selector: string, duration = 600) => {
    const element = document.querySelector(selector);
    if (element) {
      element.classList.add('upload-modal__container--shake');
      setTimeout(() => {
        element.classList.remove('upload-modal__container--shake');
      }, duration);
    }
  };

  return {
    handleBackdropClick,
    addShakeEffect,
  };
};
