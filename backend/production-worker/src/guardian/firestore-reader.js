import {
  getAccessToken
} from "../firebase.js";

import {
  getConsentDocumentPath
} from "./document-path.js";

import {
  decodeConsentRecord
} from "./decoder.js";

export async function readConsentDocument(
  env,uid,transaction
) {

  if(!transaction) {
    throw new Error("TRANSACTION_REQUIRED");
  }

  const path = getConsentDocumentPath(
    env.FIREBASE_PROJECT_ID,
    uid
  );

  const root =
    `projects/${env.FIREBASE_PROJECT_ID}` +
    `/databases/(default)/documents`;

  const token = await getAccessToken(
    env,
    "https://www.googleapis.com/auth/datastore"
  );

  const response = await fetch(
    `https://firestore.googleapis.com/v1/${root}:batchGet`,
    {

      method:"POST",

      headers:{
        Authorization:`Bearer ${token}`,
        "Content-Type":"application/json"
      },

      body:JSON.stringify({
        documents:[path],
        transaction
      }),

      signal:AbortSignal.timeout(15000)

    }
  );

  if(!response.ok) {
    throw new Error("CONSENT_READ_FAILED");
  }

  const results = await response.json();

  if(
    !Array.isArray(results) ||
    results.length !== 1
  ) {
    throw new Error("INVALID_DATABASE_RESPONSE");
  }

  const result = results[0];

  if(result.missing === path) {

    return {
      record:null,
      updateTime:null
    };

  }

  if(
    result.found?.name !== path ||
    !result.found.updateTime
  ) {
    throw new Error("INVALID_DOCUMENT");
  }

  const record = decodeConsentRecord(
    result.found
  );

  if(record.accountUid !== uid) {
    throw new Error("ACCOUNT_MISMATCH");
  }

  return {

    record,

    updateTime:result.found.updateTime

  };

}
