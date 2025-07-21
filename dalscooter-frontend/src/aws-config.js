// src/aws-config.js
import { Amplify } from 'aws-amplify';

export const amplifyConfig = {
  Auth: {
    region: 'us-east-1',
    userPoolId: 'us-east-1_jRy0LSFay', // Replace with terraform output user_pool_id
    userPoolWebClientId: '523lukfodtpk5d2vuj9pc0qc3', // Replace with terraform output client_id
    authenticationFlowType: 'CUSTOM_AUTH'
  }
};

Amplify.configure(amplifyConfig);