import { GROUP_CONFIG } from "./config.js";
import { getGroupPermissions } from "./permissions.js";
import { canCommunicate } from "../safety/contact-guard.js";

export async function authorizeGroupMessage({

  transaction,
  group,
  authenticatedUid

}) {

  if(

    !GROUP_CONFIG.enabled ||

    !GROUP_CONFIG.allowProductionWrites ||

    !getGroupPermissions(
      group,authenticatedUid
    ).canSend ||

    group.members.length > GROUP_CONFIG.maxMembers

  ) {

    throw new Error("GROUP_UNAVAILABLE");

  }

  const sender = await transaction.readSafetyContext(
    authenticatedUid
  );

  if(

    sender?.eligible !== true ||

    sender.suspended !== false ||

    sender.ageGroup !== "adult"

  ) {

    throw new Error("ACCESS_DENIED");

  }

  for(const uid of group.members) {

    if(uid === authenticatedUid) continue;

    const recipient =
      await transaction.readSafetyContext(uid);

    const relationship =
      await transaction.readRelationship(
        authenticatedUid,uid
      );

    if(

      recipient?.ageGroup !== "adult" ||

      !canCommunicate({

        sender,
        recipient,
        relationship,
        action:"message"

      })

    ) {

      throw new Error("GROUP_MESSAGE_NOT_ALLOWED");

    }

  }

  return true;

}
