import {
  CHAT_LIST
} from "./chat-list-config.js";

import {
  getAccessToken
} from "../firebase.js";

import {
  buildChatListQuery
} from "./chat-list-query.js";

import {
  decodeDocument
} from "./decoder.js";

export async function readChatList(
  env,
  transaction,
  request
) {

  if(
    !CHAT_LIST.enabled ||
    !CHAT_LIST.allowProductionAccess ||
    env.MESSAGING_ENABLED !== "true"
  ) {
    throw new Error("MESSAGING_DISABLED");
  }

  const projectId = env.FIREBASE_PROJECT_ID;

  if(
    projectId !== "wordii-chat-v2" ||
    !transaction
  ) {
    throw new Error("INVALID_DATABASE_CONTEXT");
  }

  const token = await getAccessToken(
    env,
    "https://www.googleapis.com/auth/datastore"
  );

  const root =
    `projects/${projectId}/databases/(default)/documents`;

  const response = await fetch(

    `https://firestore.googleapis.com/v1/${root}:runQuery`,

    {

      method:"POST",

      headers:{

        Authorization:`Bearer ${token}`,

        "Content-Type":"application/json"

      },

      body:JSON.stringify({

        ...buildChatListQuery(request),

        transaction

      }),

      signal:AbortSignal.timeout(15000),
      redirect:"error"

    }

  );

  if(!response.ok) {
    throw new Error("CHAT_LIST_READ_FAILED");
  }

  const rows = await response.json();

  if(!Array.isArray(rows)) {
    throw new Error("INVALID_DATABASE_RESPONSE");
  }

  const chats = [];

  for(const row of rows) {

    if(!row.document) continue;

    const chat = decodeDocument(row.document);

    if(
      !chat ||
      typeof chat.id !== "string" ||
      !/^dm_[a-f0-9]{64}$/.test(chat.id) ||
      row.document.name !== `${root}/v2Chats/${chat.id}`
    ) continue;

    chats.push(chat);

  }

  return chats;

}
