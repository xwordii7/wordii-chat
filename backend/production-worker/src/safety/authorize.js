import {
  canCommunicate
} from "./contact-guard.js";

export async function authorizeCommunication({
  repository,
  authenticatedUid,
  recipientUid,
  action
}) {

  if(
    !authenticatedUid ||
    !recipientUid ||
    authenticatedUid === recipientUid
  ) {
    return false;
  }

  if(!["message","call"].includes(action)) {
    return false;
  }

  try {

    const [
      sender,
      recipient,
      relationship
    ] = await Promise.all([

      repository.readSafetyContext(
        authenticatedUid
      ),

      repository.readSafetyContext(
        recipientUid
      ),

      repository.readRelationship(
        authenticatedUid,
        recipientUid
      )

    ]);

    if(
      sender?.uid !== authenticatedUid ||
      recipient?.uid !== recipientUid
    ) {
      return false;
    }

    return canCommunicate({

      sender,

      recipient,

      relationship,

      action

    });

  } catch {

    return false;

  }

}
