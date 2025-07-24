// src/aws-config.js
import { Amplify } from "aws-amplify";

export const amplifyConfig = {
  Auth: {
    region: 'us-east-1',
    userPoolId: 'us-east-1_TwUM2veXf', // Replace with terraform output user_pool_id
    userPoolWebClientId: '4mgdf99iqmuok9oaf7j26rmeo6', // Replace with terraform output client_id
    authenticationFlowType: 'CUSTOM_AUTH'
  }
};

Amplify.configure(amplifyConfig);
