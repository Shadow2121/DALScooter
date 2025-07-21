// src/aws-config.js
import { Amplify } from "aws-amplify";

export const amplifyConfig = {
  Auth: {
    region: "us-east-1",
    userPoolId: "us-east-1_zbd45Kwf2", // Replace with terraform output user_pool_id
    userPoolWebClientId: "7plidghas9f18rid2g3t3g5voe", // Replace with terraform output client_id
    authenticationFlowType: "CUSTOM_AUTH",
  },
};

Amplify.configure(amplifyConfig);
