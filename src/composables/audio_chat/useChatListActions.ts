import { mutationDownloadAudioMessages } from 'src/pages/audio_chat/graphql/mutationDownloadAudioMessages';
import { useQuery } from 'villus';
import { useI18n } from 'vue-i18n';

/**
 * Composable for chat list actions
 * Handles bulk download and other list-level operations
 */
export function useChatListActions(audioMessageId?: string) {
  const { t } = useI18n();
  const handleBulkDownload = async (): Promise<void> => {
    const { data } = await useQuery({
      query: mutationDownloadAudioMessages,
      variables: {
        params: {
          audioMessageId,
          isDownloadAll: !audioMessageId,
        },
      },
    });
    const url = data?.value?.downloadAudioMessages?.data?.url;
    if (url) {
      window
        .fetch(url, {
          method: 'GET',
        })
        .then((res) => {
          if (res.status === 403) {
            throw new Error('ダウンロードURLの有効期限が切れています');
          }
          return res.blob();
        })
        .then((blob) => {
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = new Date().getTime() + '.txt';
          document.body.appendChild(a);
          a.click();
          a.remove();
        })
        .catch((error) => {
          console.error('Download error:', error);
          alert(error.message || t('home.chatList.downloadError'));
        });
    }
  };

  return {
    handleBulkDownload,
  };
}
