// New Audio Messages API
export const queryGetAudioMessages = `query GetAudioMessages($params: Pager!) {
  getAudioMessages(params: $params) {
    data {
      audioMessageId
      content
      type
      createdAt
      audio {
        audioId
        fileName
        createdAt
      }
    }
    paging {
      limit
      offset
      page
      totalCount
      isNext
      isPrev
      orders
      filters
    }
  }
}`;
