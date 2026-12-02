import {
  getAccessToken
} from "../firebase.js";

import {
  decodeDocument
} from "./decoder.js";

export async function readTransactionDocument(
  env,
  path,
  transaction
) {

  if(
    !transaction ||
    typeof path !== "string" ||
    !path ||
    path.startsWith("/") ||
    path.split("/").some(part=>
      !part || part==="." || part===".."
    ) ||
    path.split("/").length % 2 !== 0
  ) {
    throw new Error("INVALID_READ_REQUEST");
  }

  const project = env.FIREBASE_PROJECT_ID;

  if(project !== "wordii-chat-v2") {
    throw new Error("INVALID_PROJECT");
  }

  if(!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(
    project || ""
  )) {
    throw new Error("INVALID_PROJECT");
  }

  const root =
    `projects/${project}/databases/(default)/documents`;

  const name = `${root}/${path}`;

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

        documents:[name],

        transaction

      }),

      signal:AbortSignal.timeout(15000),
      redirect:"error"

    }

  );

  if(!response.ok) {
    throw new Error("DATABASE_READ_FAILED");
  }

  const results = await response.json();

  if(!Array.isArray(results) || results.length !== 1) {
    throw new Error("INVALID_DATABASE_RESPONSE");
  }

  const result = results[0];

  if(result.missing === name) {
    return null;
  }

  if(result.found?.name !== name) {
    throw new Error("DOCUMENT_MISMATCH");
  }

  return decodeDocument(result.found);

}
