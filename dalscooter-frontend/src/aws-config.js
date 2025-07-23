// src/aws-config.js
import { Amplify } from "aws-amplify";

export const amplifyConfig = {
  Auth: {
    region: 'us-east-1',
    userPoolId: 'us-east-1_Q2nFCNK2M', // Replace with terraform output user_pool_id
    userPoolWebClientId: '176dkl7oeatj3l7uaitdh61kag', // Replace with terraform output client_id
    authenticationFlowType: 'CUSTOM_AUTH'
  }
};

Amplify.configure(amplifyConfig);
