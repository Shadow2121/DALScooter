// src/aws-config.js
import { Amplify } from "aws-amplify";

export const amplifyConfig = {
  Auth: {
    region: 'us-east-1',
    userPoolId: 'us-east-1_VFB96hLww', // Replace with terraform output user_pool_id
    userPoolWebClientId: '75r3sde8aanpaasbpqoa0q7isa', // Replace with terraform output client_id
    authenticationFlowType: 'CUSTOM_AUTH'
  }
};

Amplify.configure(amplifyConfig);
