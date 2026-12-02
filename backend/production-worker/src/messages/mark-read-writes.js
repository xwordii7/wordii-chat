import {
  buildUnreadWrite
} from "./unread-writes.js";

export function buildMarkReadWrite({

  projectId,

  chatId,

  uid,

  count,

  lastReadMessageId

}) {

  if(

    count !== 0 ||

    typeof lastReadMessageId !== "string" ||

    !/^[a-zA-Z0-9_-]{1,128}$/.test(lastReadMessageId)

  ) {

    throw new Error("INVALID_READ_STATE");

  }

  const write = buildUnreadWrite({

    projectId,

    chatId,

    uid,

    count

  });

  write.update.fields.lastReadMessageId = {

    stringValue:lastReadMessageId

  };

  write.updateMask.fieldPaths.push(
    "lastReadMessageId"
  );

  write.updateTransforms.push({

    fieldPath:"lastReadAt",

    setToServerValue:"REQUEST_TIME"

  });

  return write;

}
