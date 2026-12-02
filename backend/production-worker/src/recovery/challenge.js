import {
  generateRecoveryNonce
} from "./crypto.js";

import {
  createRecoveryTiming
} from "./timing.js";

export function createRecoveryChallenge(method) {

  if (!["email","mobile"].includes(method)) {
    throw new Error("INVALID_METHOD");
  }

  return {

    challengeId:generateRecoveryNonce(),

    method,

    ...createRecoveryTiming(),

    attempts:0,

    verified:false,

    consumed:false,

    status:"pending"

  };

}
