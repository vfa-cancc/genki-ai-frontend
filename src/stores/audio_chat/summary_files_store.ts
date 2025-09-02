import { defineStore } from 'pinia';
import { useMutation, useQuery } from 'villus';
import { mutationUploadAudio } from '../../pages/audio_chat/graphql/mutationUploadAudio';
import { queryGetUploadAudioPresignedUrl } from '../../pages/audio_chat/graphql/queryGetUploadAudioPresignedUrl';
import {
  GetSignedUrlParams,
  UploadFileParams,
  UploadAudioParams,
} from '../../model/audio_chat/summaryFile';
import { uploadFileWithProgress } from '../../utils/uploadProgress';

export const useSummaryFilesStore = defineStore('useSummaryFilesStore', {
  state: () => ({}),

  getters: {},

  actions: {
    async getSignedUrl(params: GetSignedUrlParams) {
      try {
        const { data, error } = await useQuery({
          query: queryGetUploadAudioPresignedUrl,
          variables: { params: params },
        });
        if (error?.value) {
          throw error.value;
        }
        const result = data.value?.getUploadAudioPresignedUrl?.data;
        return result;
      } catch (error) {
        throw error;
      }
    },

    async uploadFile(data: UploadFileParams) {
      try {
        return await uploadFileWithProgress({
          file: data.file,
          url: data.url,
          onProgress: data.onProgress,
        });
      } catch (error) {
        throw error;
      }
    },

    async uploadAudio(params: UploadAudioParams) {
      try {
        const { execute } = useMutation(mutationUploadAudio);
        const variables = {
          params,
        };
        const { data, error } = await execute(variables);
        if (error) throw error;
        return data?.uploadAudio?.data;
      } catch (error) {
        throw error;
      }
    },
  },
});
