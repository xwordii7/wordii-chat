import {
  canCommunicate
} from "../safety/contact-guard.js";

export async function authorizeDirectChat({

  transaction,

  authenticatedUid,

  recipientUid

}) {

  if(

    !authenticatedUid ||

    !recipientUid ||

    authenticatedUid === recipientUid

  ) {

    throw new Error("INVALID_CHAT_MEMBERS");

  }

  const sender =
    await transaction.readSafetyContext(
      authenticatedUid
    );

  const recipient =
    await transaction.readSafetyContext(
      recipientUid
    );

  const relationship =
    await transaction.readRelationship(

      authenticatedUid,

      recipientUid

    );

  if(

    sender?.uid !== authenticatedUid ||

    recipient?.uid !== recipientUid ||

    !canCommunicate({

      sender,

      recipient,

      relationship,

      action:"message"

    })

  ) {

    throw new Error("ACCESS_DENIED");

  }

  return {

    allowed:true,

    members:[
      authenticatedUid,
      recipientUid
    ].sort()

  };

}
