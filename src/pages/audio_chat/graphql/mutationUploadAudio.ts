export const mutationUploadAudio = `mutation UploadAudio($params: UploadAudioParams!) {
    uploadAudio(params: $params) {
        data {
            audioId
            fileName
            fileSize
            mimeType
            key
            status
        }
    }
}`;
