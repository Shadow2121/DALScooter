// src/aws-config.js
import { Amplify } from "aws-amplify";

export const amplifyConfig = {
  Auth: {
    region: 'us-east-1',
    userPoolId: 'us-east-1_o0GQnWkxI', // Replace with terraform output user_pool_id
    userPoolWebClientId: '5p9ef9v76hgp4q0o0rqgu9m6rm', // Replace with terraform output client_id
    authenticationFlowType: 'CUSTOM_AUTH'
  }
};

Amplify.configure(amplifyConfig);
