// src/aws-config.js
import { Amplify } from "aws-amplify";

export const amplifyConfig = {
  Auth: {
    region: 'us-east-1',
    userPoolId: 'us-east-1_Iw5Y1kImb', // Replace with terraform output user_pool_id
    userPoolWebClientId: '16j6en75mefmgri1up69vdqtt1', // Replace with terraform output client_id
    authenticationFlowType: 'CUSTOM_AUTH'
  }
};

Amplify.configure(amplifyConfig);
