export const mutationSendAudioMessage = `mutation SendAudioMessage($params: SendAudioMessageParams!) {
    sendAudioMessage(params: $params) {
        data {
            result
        }
    }
}`;
