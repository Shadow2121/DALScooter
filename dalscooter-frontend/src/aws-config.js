// src/aws-config.js
import { Amplify } from 'aws-amplify';

export const amplifyConfig = {
  Auth: {
    region: 'us-east-1',
    userPoolId: 'us-east-1_SWFdhrnTF', // Replace with terraform output user_pool_id
    userPoolWebClientId: '6bqtftdpghie4eoqd6c3l93amh', // Replace with terraform output client_id
    authenticationFlowType: 'CUSTOM_AUTH'
  }
};

Amplify.configure(amplifyConfig);