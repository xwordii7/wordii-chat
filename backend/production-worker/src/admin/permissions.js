const PERMISSIONS = Object.freeze({
  admin:[
    "review_reports",
    "suspend_accounts",
    "restore_accounts",
    "review_appeals",
    "manage_verified"
  ],

  pre_admin:[
    "review_reports",
    "review_appeals"
  ]
});

export async function requireAdminPermission({
  verifiedUid,
  permission,
  repository
}) {
  if (typeof verifiedUid !== "string" ||
      !/^[A-Za-z0-9_-]{1,128}$/.test(verifiedUid) ||
      /^__.*__$/.test(verifiedUid)) {
    throw new Error("Authentication required");
  }

  const account =
    await repository.readUser(verifiedUid);

  const grant =
    await repository.readAdminGrant(verifiedUid);

  if (!account ||
      account.uid !== verifiedUid ||
      account.suspended!==false ||
      account.disabled===true ||
      account.deleted===true ||
      account.status!=="ACTIVE" ||
      !grant ||
      grant.uid!==verifiedUid ||
      grant.enabled!==true) {
    throw new Error("Permission denied");
  }

  const allowed = Object.hasOwn(
    PERMISSIONS, grant.role
  ) ? PERMISSIONS[grant.role] : [];

  if (
    account.disabled === true ||
    account.deleted === true ||
    ["SUSPENDED","DELETED","DISABLED","BANNED"]
      .includes(String(account.status || "").toUpperCase())
  ) {
    throw new Error("Permission denied");
  }

  if (!allowed.includes(permission) ||
      !Array.isArray(grant.permissions) ||
      !grant.permissions.includes(permission)) {
    throw new Error("Permission denied");
  }

  return {
    uid:verifiedUid,
    role:grant.role,
    permission
  };
}
