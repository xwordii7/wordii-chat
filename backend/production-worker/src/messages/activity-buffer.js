import {
  buildUnreadWrite
} from "./unread-writes.js";

import {
  buildChatActivityWrite
} from "./chat-activity-writes.js";

export function createActivityBuffer(projectId) {

  let writes = [];

  return {

    prepare({activity,unread}) {

      if(writes.length !== 0) {

        throw new Error("DUPLICATE_ACTIVITY_WRITE");

      }

      if(activity.chatId !== unread.chatId) {

        throw new Error("INVALID_ACTIVITY_CONTEXT");

      }

      writes = [

        buildChatActivityWrite({

          projectId,

          activity

        }),

        buildUnreadWrite({

          projectId,

          ...unread

        })

      ];

    },

    finish() {

      return [...writes];

    },

    discard() {

      writes = [];

    }

  };

}
