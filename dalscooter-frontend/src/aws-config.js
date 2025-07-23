// src/aws-config.js
import { Amplify } from "aws-amplify";

export const amplifyConfig = {
  Auth: {
    region: 'us-east-1',
    userPoolId: 'us-east-1_qfICMM3A3', // Replace with terraform output user_pool_id
    userPoolWebClientId: '3fpps2ufds502aacjhkifvlkrd', // Replace with terraform output client_id
    authenticationFlowType: 'CUSTOM_AUTH'
  }
};

Amplify.configure(amplifyConfig);
