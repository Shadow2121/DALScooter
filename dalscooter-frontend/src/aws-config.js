// src/aws-config.js
import { Amplify } from 'aws-amplify';

export const amplifyConfig = {
  Auth: {
    region: 'us-east-1',
    userPoolId: 'us-east-1_zBoFKgzZE', // Replace with terraform output user_pool_id
    userPoolWebClientId: '7v1vr8a4h0ca5nqb4uiklb479b', // Replace with terraform output client_id
    authenticationFlowType: 'CUSTOM_AUTH'
  }
};

Amplify.configure(amplifyConfig);