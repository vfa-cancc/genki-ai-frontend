export const queryGetUploadAudioPresignedUrl = `
query GetUploadAudioPresignedUrl($params: GetUploadAudioPresignedUrlParams!) {
    getUploadAudioPresignedUrl(params: $params) {
        data {
            url
            key
        }
    }
}
`;
