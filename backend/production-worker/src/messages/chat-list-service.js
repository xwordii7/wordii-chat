import {
  buildConversationMetadata
} from "./chat-list-metadata.js";

import {
  CHAT_LIST
} from "./chat-list-config.js";

import {
  validateChatListRequest
} from "./chat-list-validation.js";

import {
  authorizeChatListItem
} from "./chat-list-access.js";

import {
  buildChatListResponse
} from "./chat-list-response.js";

export async function getChatList({

  database,

  authenticatedUid,

  body

}) {

  if(

    !CHAT_LIST.enabled ||

    !CHAT_LIST.allowProductionAccess

  ) {

    throw new Error("MESSAGING_DISABLED");

  }

  if(!authenticatedUid) {

    throw new Error("UNAUTHORIZED");

  }

  const request =
    validateChatListRequest(body);

  return database.runReadTransaction(

    async transaction=>{

      const account =
        await transaction.readSafetyContext(
          authenticatedUid
        );

      if(

        account?.uid !== authenticatedUid ||

        account.eligible !== true ||

        account.suspended !== false

      ) {

        throw new Error("ACCESS_DENIED");

      }

      const chats =
        await transaction.readChatList({

          authenticatedUid,

          limit:request.limit

        });

      const authorized = [];

      for(const chat of chats.slice(0,request.limit)) {

        const item =
          await authorizeChatListItem({

            transaction,

            authenticatedUid,

            chat

          });

        if(item) {

          const metadata =
            await buildConversationMetadata({

              transaction,

              chat,

              authenticatedUid

            });

          authorized.push({

            ...item,

            ...metadata

          });

        }

      }

      return {

        ...buildChatListResponse(authorized),

        hasMore:chats.length > request.limit

      };

    }

  );

}
