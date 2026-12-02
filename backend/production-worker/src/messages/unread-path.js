import {
  chatPath
} from "./paths.js";

export function unreadPath(chatId,uid) {

  if(

    typeof uid !== "string" ||

    !/^[a-zA-Z0-9_-]{1,128}$/.test(uid) ||

    /^__.*__$/.test(uid)

  ) {

    throw new Error("INVALID_ACCOUNT_ID");

  }

  return `${chatPath(chatId)}/unread/${uid}`;

}
