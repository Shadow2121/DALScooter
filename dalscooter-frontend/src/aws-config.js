// src/aws-config.js
import { Amplify } from 'aws-amplify';

export const amplifyConfig = {
  Auth: {
    region: 'us-east-1',
    userPoolId: 'us-east-1_8oD6tvqMY', // Replace with terraform output user_pool_id
    userPoolWebClientId: '4mijnpp5pv6s7mk1sfor7orp88', // Replace with terraform output client_id
    authenticationFlowType: 'CUSTOM_AUTH'
  }
};

Amplify.configure(amplifyConfig);