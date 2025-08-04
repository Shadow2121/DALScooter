// src/aws-config.js
import { Amplify } from "aws-amplify";

export const amplifyConfig = {
  Auth: {
    region: "us-east-1",
    userPoolId: "us-east-1_SwLjpMhPe", // Replace with terraform output user_pool_id
    userPoolWebClientId: "1a0u4t0fgr48c9nsuieaeaeun2", // Replace with terraform output client_id
    authenticationFlowType: "CUSTOM_AUTH",
  },
};

Amplify.configure(amplifyConfig);
