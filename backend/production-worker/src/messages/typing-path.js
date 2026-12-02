import {
  chatPath
} from "./paths.js";

export function typingPath(chatId,uid) {

  if(
    typeof uid !== "string" ||
    !uid ||
    uid.length > 128 ||
    uid.includes("/") ||
    uid === "." ||
    uid === ".." ||
    /^__.*__$/.test(uid)
  ) {
    throw new Error("INVALID_USER_ID");
  }

  return `${chatPath(chatId)}/typing/${uid}`;

}
