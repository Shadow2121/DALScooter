// src/aws-config.js
import { Amplify } from "aws-amplify";

export const amplifyConfig = {
  Auth: {
    region: 'us-east-1',
    userPoolId: 'us-east-1_tAXiJb4Rp', // Replace with terraform output user_pool_id
    userPoolWebClientId: '5qgi7cra67d84ebm2hooilm1q9', // Replace with terraform output client_id
    authenticationFlowType: 'CUSTOM_AUTH'
  }
};

Amplify.configure(amplifyConfig);
