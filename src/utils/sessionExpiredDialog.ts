import { createApp, h } from 'vue';
import { createI18n } from 'vue-i18n';
import CustomDialog from '../components/others/CustomDialog.vue';
import messages from '../i18n';

// Global flag to prevent multiple dialogs
let isDialogShowing = false;

/**
 * Show session expired dialog (only one at a time)
 * @param onConfirm Callback when user clicks OK button
 */
export const showSessionExpiredDialog = (onConfirm: () => void): void => {
  // Prevent multiple dialogs
  if (isDialogShowing) {
    return;
  }

  // Set flag to prevent other dialogs
  isDialogShowing = true;
  // Create i18n instance
  const i18n = createI18n({
    locale: 'ja-JP', // Default to Japanese
    fallbackLocale: 'en-US',
    messages,
  });

  // Create dialog container
  const dialogContainer = document.createElement('div');
  document.body.appendChild(dialogContainer);

  // Create Vue app with dialog
  const dialogApp = createApp({
    setup() {
      const handleOk = () => {
        // Call the onConfirm callback
        onConfirm();

        // Reset flag before cleanup
        isDialogShowing = false;

        // Clean up
        dialogApp.unmount();
        document.body.removeChild(dialogContainer);
      };

      return () =>
        h(CustomDialog, {
          visible: true,
          description: i18n.global.t('session.expired'),
          showCancelButton: false,
          okText: i18n.global.t('common.ok'),
          closeOnBackdrop: false,
          onOk: handleOk,
        });
    },
  });

  // Add i18n to app
  dialogApp.use(i18n);

  // Mount dialog
  dialogApp.mount(dialogContainer);
};