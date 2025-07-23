// src/aws-config.js
import { Amplify } from "aws-amplify";

export const amplifyConfig = {
  Auth: {
    region: 'us-east-1',
    userPoolId: 'us-east-1_4gkMjeN70', // Replace with terraform output user_pool_id
    userPoolWebClientId: '4q2td0tfbrdnc5hhjbr90hhqms', // Replace with terraform output client_id
    authenticationFlowType: 'CUSTOM_AUTH'
  }
};

Amplify.configure(amplifyConfig);
