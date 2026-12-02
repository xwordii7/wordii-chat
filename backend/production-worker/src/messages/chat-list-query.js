import {
  CHAT_LIST
} from "./chat-list-config.js";

export function buildChatListQuery({

  authenticatedUid,

  limit

}) {

  if(

    typeof authenticatedUid !== "string" ||

    !authenticatedUid ||

    authenticatedUid.length > 128 ||

    !Number.isInteger(limit) ||

    limit < 1 ||

    limit > CHAT_LIST.maxPageSize

  ) {

    throw new Error("INVALID_CHAT_LIST_REQUEST");

  }

  return {

    structuredQuery:{

      from:[
        {collectionId:"v2Chats"}
      ],

      where:{

        fieldFilter:{

          field:{
            fieldPath:"members"
          },

          op:"ARRAY_CONTAINS",

          value:{
            stringValue:authenticatedUid
          }

        }

      },

      orderBy:[

        {
          field:{fieldPath:"createdAt"},
          direction:"DESCENDING"
        },

        {
          field:{fieldPath:"__name__"},
          direction:"DESCENDING"
        }

      ],

      limit:limit+1

    }

  };

}
