import {
  getAccessToken
} from "../firebase.js";

import {
  buildHistoryQuery
} from "./history-query.js";

import {
  decodeDocument
} from "./decoder.js";

import {
  MESSAGE_HISTORY
} from "./history-config.js";

export async function readMessageHistory(
  env,
  transaction,
  body
) {

  if(
    !MESSAGE_HISTORY.enabled ||
    !MESSAGE_HISTORY.allowProductionAccess ||
    env.MESSAGING_ENABLED !== "true" ||
    !transaction
  ) {
    throw new Error("MESSAGING_DISABLED");
  }

  const query = buildHistoryQuery(
    env.FIREBASE_PROJECT_ID,
    body
  );

  const token = await getAccessToken(
    env,
    "https://www.googleapis.com/auth/datastore"
  );

  const response = await fetch(

    `https://firestore.googleapis.com/v1/${query.parent}:runQuery`,

    {

      method:"POST",

      headers:{

        Authorization:`Bearer ${token}`,

        "Content-Type":"application/json"

      },

      body:JSON.stringify({

        structuredQuery:query.structuredQuery,

        transaction

      }),

      signal:AbortSignal.timeout(15000)

    }

  );

  if(!response.ok) {
    throw new Error("HISTORY_UNAVAILABLE");
  }

  const rows = await response.json();

  if(!Array.isArray(rows)) {
    throw new Error("INVALID_HISTORY");
  }

  return rows
    .filter(row=>row.document)
    .map(row=>{

      const document = row.document;

      const message = decodeDocument(document);

      const expectedName =
        `${query.parent}/messages/${message.id}`;

      if(document.name !== expectedName) {
        throw new Error("INVALID_HISTORY_DOCUMENT");
      }

      return {

        ...message,

        cursorTimestamp:
          document.fields?.createdAt?.timestampValue

      };

    });

}
