import {
  CHAT_ACTIVITY
} from "./chat-activity-config.js";

export function incrementUnreadCount({

  currentCount,

  senderUid,

  recipientUid,

  duplicate=false

}) {

  if(

    !senderUid ||

    !recipientUid ||

    senderUid === recipientUid ||

    !Number.isSafeInteger(currentCount) ||

    currentCount < 0 ||

    currentCount > CHAT_ACTIVITY.maxUnreadCount

  ) {

    throw new Error("INVALID_UNREAD_STATE");

  }

  if(duplicate) {
    return currentCount;
  }

  return Math.min(

    currentCount + 1,

    CHAT_ACTIVITY.maxUnreadCount

  );

}
