// src/aws-config.js
import { Amplify } from "aws-amplify";

export const amplifyConfig = {
  Auth: {
    region: 'us-east-1',
    userPoolId: 'us-east-1_S80HY1rYa', // Replace with terraform output user_pool_id
    userPoolWebClientId: '1j6uqsg4oj2h2gooa2h3nljk8k', // Replace with terraform output client_id
    authenticationFlowType: 'CUSTOM_AUTH'
  }
};

Amplify.configure(amplifyConfig);
