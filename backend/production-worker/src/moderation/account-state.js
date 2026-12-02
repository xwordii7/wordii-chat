export function prepareModerationAction({

  adminUid,
  targetUid,
  targetAccount,
  action,
  reason

}) {

  if(

    typeof adminUid !== "string" ||
    !/^[A-Za-z0-9_-]{1,128}$/.test(adminUid) ||
    /^__.*__$/.test(adminUid) ||

    typeof targetUid !== "string" ||
    !/^[A-Za-z0-9_-]{1,128}$/.test(targetUid) ||
    /^__.*__$/.test(targetUid) ||

    adminUid === targetUid ||

    !targetAccount ||

    targetAccount.uid !== targetUid ||

    targetAccount.isAdmin !== false ||
    targetAccount.deleted === true ||
    targetAccount.disabled === true ||
    ["DELETED","DISABLED","BANNED"]
      .includes(String(targetAccount.status || "").toUpperCase()) ||

    typeof reason !== "string" ||

    reason.trim().length < 5 ||

    reason.length > 500

  ) {

    throw new Error("ACTION_DENIED");

  }

  const states = {

    WARN:"WARNING",

    SUSPEND:"SUSPENDED",

    RESTORE:"ACTIVE"

  };

  if(!Object.hasOwn(states,action)) {

    throw new Error("INVALID_ACTION");

  }

  return {

    accountUpdate:{

      status:action === "WARN" &&
        targetAccount.suspended === true
        ? "SUSPENDED" : states[action],

      suspended:action === "SUSPEND"
        ? true
        : action === "RESTORE"
          ? false
          : targetAccount.suspended === true,

      updatedAt:Date.now()

    },

    audit:{

      id:crypto.randomUUID(),

      adminUid,

      targetUid,

      action,

      reason:reason.trim(),

      createdAt:Date.now()

    }

  };

}
