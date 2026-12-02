import {
  validateHistoryRequest
} from "./history-validation.js";

export function buildHistoryQuery(projectId,body) {

  const request = validateHistoryRequest(body);

  if(
    !/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(
      projectId || ""
    )
  ) {
    throw new Error("INVALID_PROJECT");
  }

  const parent =
    `projects/${projectId}/databases/(default)/documents/v2Chats/${request.chatId}`;

  const structuredQuery = {

    from:[{

      collectionId:"messages",

      allDescendants:false

    }],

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

    limit:request.limit+1

  };

  if(request.cursor) {

    structuredQuery.startAt = {

      before:false,

      values:[

        {

          timestampValue:request.cursor.createdAt

        },

        {

          referenceValue:
            `${parent}/messages/${request.cursor.id}`

        }

      ]

    };

  }

  return {

    parent,

    structuredQuery

  };

}
