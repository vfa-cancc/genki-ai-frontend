export const mutationLoginUser = `
  mutation Login($params: LoginParams!) { 
    login(params: $params) { 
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
