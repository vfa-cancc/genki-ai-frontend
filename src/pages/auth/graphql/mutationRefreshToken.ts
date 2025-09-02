export const mutationRefreshToken = `
  mutation RefreshToken($params: RefreshTokenParams!) { 
    refreshToken(params: $params) { 
      data { 
        auth { 
          accessToken 
          refreshToken 
          expired 
          tokenType 
        } 
        user { 
          userId 
          email 
          name 
        } 
      } 
    } 
  }
`;
