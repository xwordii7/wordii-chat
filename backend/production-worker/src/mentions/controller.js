import { findMentionAccount } from "./search.js";
import { createMentionDatabase } from "./database.js";

export async function searchAccounts({
  senderUid,
  username,
  projectId,
  getAccessToken,
  verifyApprovedContact
}) {
  if (!senderUid) {
    throw new Error("Authentication required");
  }

  if (typeof verifyApprovedContact !== "function") {
    throw new Error("Contact verification unavailable");
  }

  const database = createMentionDatabase({
    projectId,
    getAccessToken
  });

  return findMentionAccount({
    senderUid,
    username,
    readUser:database.readUser,
    readUsername:database.readUsername,
    isApprovedContact:async (sender, recipient) => {
      return await verifyApprovedContact(
        sender,
        recipient,
        database
      ) === true;
    }
  });
}
