// src/aws-config.js
import { Amplify } from "aws-amplify";

export const amplifyConfig = {
  Auth: {
    region: 'us-east-1',
    userPoolId: 'us-east-1_4SPalvE6S', // Replace with terraform output user_pool_id
    userPoolWebClientId: '6bb1q26256fnpt8ufvtnk773br', // Replace with terraform output client_id
    authenticationFlowType: 'CUSTOM_AUTH'
  }
};

Amplify.configure(amplifyConfig);
