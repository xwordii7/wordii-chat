import {
  buildReactionResponse
} from "./reaction-response.js";

export async function attachMessageReactions({

  transaction,

  messages,

  chatId,

  members,

  authenticatedUid

}) {

  if(

    !Array.isArray(messages) ||

    messages.length > 50 ||

    !Array.isArray(members) ||

    members.length !== 2 ||

    !members.includes(authenticatedUid)

  ) {

    throw new Error("ACCESS_DENIED");

  }

  const result = [];

  for(const message of messages) {

    if(message.chatId !== chatId) {

      throw new Error("INVALID_MESSAGE");

    }

    const reactions = message.deleted === false

      ? await transaction.readReactions(

          chatId,

          message.id,

          members

        )

      : [];

    result.push({

      ...message,

      ...buildReactionResponse({

        message,

        reactions,

        members,

        authenticatedUid

      })

    });

  }

  return result;

}
