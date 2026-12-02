import {
  unreadPath
} from "./unread-path.js";

import {
  CHAT_ACTIVITY
} from "./chat-activity-config.js";

export function buildUnreadWrite({

  projectId,

  chatId,

  uid,

  count

}) {

  if(

    !Number.isSafeInteger(count) ||

    count < 0 ||

    count > CHAT_ACTIVITY.maxUnreadCount

  ) {

    throw new Error("INVALID_UNREAD_COUNT");

  }

  return {

    update:{

      name:`projects/${projectId}/databases/(default)/documents/${unreadPath(chatId,uid)}`,

      fields:{

        chatId:{stringValue:chatId},

        uid:{stringValue:uid},

        count:{integerValue:String(count)},

        schemaVersion:{integerValue:"2"}

      }

    },

    updateMask:{

      fieldPaths:[

        "chatId",

        "uid",

        "count",

        "schemaVersion"

      ]

    },

    updateTransforms:[

      {

        fieldPath:"updatedAt",

        setToServerValue:"REQUEST_TIME"

      }

    ]

  };

}
