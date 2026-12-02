import {
  readTransactionDocument
} from "./reader.js";

import {
  messagePath
} from "./paths.js";

import {
  MESSAGE_ACTIONS
} from "./message-actions-config.js";

export function createReactionReader(env,transaction) {

  return {

    async readReactions(chatId,messageId,members) {

      if(
        !MESSAGE_ACTIONS.enabled ||
        !MESSAGE_ACTIONS.reactions
      ) return [];

      if(

        !Array.isArray(members) ||

        members.length !== 2 ||

        new Set(members).size !== 2

      ) {

        throw new Error("INVALID_MEMBERSHIP");

      }

      const reactions = [];

      for(const uid of members) {

        if(
          typeof uid !== "string" ||
          !/^[a-zA-Z0-9_-]{1,128}$/.test(uid)
        ) {

          throw new Error("INVALID_MEMBER");

        }

        const path =
          messagePath(chatId,messageId)+
          `/reactions/${uid}`;

        const record = await readTransactionDocument(

          env,

          path,

          transaction

        );

        if(

          record &&

          record.actorUid === uid &&

          record.chatId === chatId &&

          record.messageId === messageId &&

          MESSAGE_ACTIONS.allowedReactions.includes(
            record.reaction
          )

        ) {

          reactions.push(record);

        }

      }

      return reactions;

    }

  };

}
