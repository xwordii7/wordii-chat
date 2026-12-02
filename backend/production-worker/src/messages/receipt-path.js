import {
  messagePath
} from "./paths.js";

export function receiptPath(chatId,messageId) {

  return `${messagePath(chatId,messageId)}/receipts/recipient`;

}
