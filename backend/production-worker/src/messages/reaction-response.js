import {
  MESSAGE_ACTIONS
} from "./message-actions-config.js";

export function buildReactionResponse({

  message,

  reactions,

  members,

  authenticatedUid

}) {

  if(

    !message ||

    message.deleted !== false ||

    !Array.isArray(members) ||

    !members.includes(authenticatedUid)

  ) {

    return {

      reactions:[],

      myReaction:null

    };

  }

  const counts = new Map();

  const seen = new Set();

  let myReaction = null;

  for(const item of reactions || []) {

    if(

      !item ||

      item.messageId !== message.id ||

      item.chatId !== message.chatId ||

      !members.includes(item.actorUid) ||

      seen.has(item.actorUid) ||

      !MESSAGE_ACTIONS.allowedReactions.includes(
        item.reaction
      )

    ) continue;

    seen.add(item.actorUid);

    counts.set(

      item.reaction,

      (counts.get(item.reaction) || 0)+1

    );

    if(item.actorUid === authenticatedUid) {

      myReaction = item.reaction;

    }

  }

  return {

    reactions:Array.from(

      counts,

      ([emoji,count])=>({emoji,count})

    ),

    myReaction

  };

}
