// src/aws-config.js
import { Amplify } from "aws-amplify";

export const amplifyConfig = {
  Auth: {
    region: 'us-east-1',
    userPoolId: 'us-east-1_EhOuGePWC', // Replace with terraform output user_pool_id
    userPoolWebClientId: '2n20nqs0112mg0ec5qv1reeq28', // Replace with terraform output client_id
    authenticationFlowType: 'CUSTOM_AUTH'
  }
};

Amplify.configure(amplifyConfig);
