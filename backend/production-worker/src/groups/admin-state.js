import { GROUP_CONFIG } from "./config.js";
import { getGroupPermissions } from "./permissions.js";

export function changeGroupAdmin({

  group,
  authenticatedUid,
  targetUid,
  promote

}) {

  if(

    !getGroupPermissions(
      group,authenticatedUid
    ).owner ||

    !group.members.includes(targetUid) ||

    targetUid === group.ownerUid ||

    typeof promote !== "boolean"

  ) {

    throw new Error("ACCESS_DENIED");

  }

  const admins = new Set(group.admins);

  if(promote) {

    admins.add(targetUid);

    if(admins.size > GROUP_CONFIG.maxAdmins) {

      throw new Error("ADMIN_LIMIT");

    }

  } else {

    admins.delete(targetUid);

  }

  return {admins:[...admins]};

}

export function transferGroupOwnership({

  group,
  authenticatedUid,
  targetUid,
  approvedTransfer

}) {

  if(

    !getGroupPermissions(
      group,authenticatedUid
    ).owner ||

    targetUid === authenticatedUid ||

    !group.members.includes(targetUid) ||

    !group.admins.includes(targetUid) ||

    approvedTransfer?.groupId !== group.id ||

    approvedTransfer?.senderUid !== authenticatedUid ||

    approvedTransfer?.recipientUid !== targetUid ||

    approvedTransfer?.status !== "APPROVED" ||

    approvedTransfer?.expiresAt <= Date.now()

  ) {

    throw new Error("TRANSFER_NOT_ALLOWED");

  }

  return {

    ownerUid:targetUid,

    updatedAt:Date.now()

  };

}
