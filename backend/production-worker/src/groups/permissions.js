export function getGroupPermissions(group,uid) {

  const member = Boolean(

    group?.active === true &&

    Array.isArray(group.members) &&

    group.members.includes(uid)

  );

  const owner = member &&
    group.ownerUid === uid;

  const admin = member && (

    owner ||

    group.admins?.includes(uid) === true

  );

  return {

    member,

    owner,

    admin,

    canInvite:admin,

    canEdit:admin,

    canRemoveMembers:admin,

    canManageAdmins:owner,

    canDelete:owner,

    canLeave:member && !owner,

    canSend:member && (

      group.messagePolicy === "ALL_MEMBERS" ||

      admin

    )

  };

}
