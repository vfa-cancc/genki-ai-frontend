export const mutationDownloadAudioMessages = `query DownloadAudioMessages($params: DownloadAudioMessagesParams!) {
    downloadAudioMessages(params: $params) {
        data {
            url
        }
    }
}
`;
