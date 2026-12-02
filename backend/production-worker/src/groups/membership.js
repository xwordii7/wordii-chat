import { GROUP_CONFIG } from "./config.js";
import { getGroupPermissions } from "./permissions.js";

export function acceptGroupInvitation({

  group,
  invitation,
  authenticatedUid,
  safety,
  inviterSafety,
  relationship

}) {

  if(

    group?.active !== true ||

    invitation?.status !== "PENDING" ||

    invitation.groupId !== group.id ||

    invitation.recipientUid !== authenticatedUid ||

    invitation.expiresAt <= Date.now() ||

    safety?.uid !== authenticatedUid ||

    safety.eligible !== true ||

    safety.suspended !== false ||

    safety.ageGroup !== "adult" ||

    inviterSafety?.uid !== invitation.senderUid ||

    inviterSafety.eligible !== true ||

    inviterSafety.suspended !== false ||

    inviterSafety.ageGroup !== "adult" ||

    relationship?.mutuallyApproved !== true ||

    relationship.blockedBySender !== false ||

    relationship.blockedByRecipient !== false ||

    !getGroupPermissions(
      group,invitation.senderUid
    ).canInvite ||

    group.members.includes(authenticatedUid) ||

    group.members.length >= GROUP_CONFIG.maxMembers

  ) {

    throw new Error("INVITATION_UNAVAILABLE");

  }

  const members = [

    ...group.members,

    authenticatedUid

  ];

  return {

    groupUpdate:{

      members,

      memberCount:members.length

    },

    invitationUpdate:{

      status:"APPROVED",

      approvedAt:Date.now()

    }

  };

}

export function removeGroupMember({

  group,
  authenticatedUid,
  targetUid

}) {

  const permissions = getGroupPermissions(
    group,authenticatedUid
  );

  if(

    !permissions.member ||

    !group.members.includes(targetUid) ||

    targetUid === group.ownerUid

  ) {

    throw new Error("ACCESS_DENIED");

  }

  if(targetUid !== authenticatedUid) {

    if(!permissions.admin) {

      throw new Error("ACCESS_DENIED");

    }

    if(
      group.admins.includes(targetUid) &&
      !permissions.owner
    ) {

      throw new Error("ACCESS_DENIED");

    }

  }

  const members = group.members.filter(
    uid=>uid !== targetUid
  );

  return {

    members,

    admins:group.admins.filter(
      uid=>uid !== targetUid
    ),

    memberCount:members.length

  };

}
