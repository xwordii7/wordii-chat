import {
  requireModerator
} from "./admin-access.js";

import {
  requireAdminPermission
} from "../admin/permissions.js";

import {
  createSafetyReader
} from "../messages/safety-reader.js";

import {
  verifyFirebaseToken
} from "../auth.js";

import {
  getFirebaseUser
} from "../firebase.js";

export async function authorizeModeration({
  request,
  env,
  transaction,
  repository,
  permission
}) {

  if (
    env.FIREBASE_PROJECT_ID !== "wordii-chat-v2" ||
    !transaction ||
    !repository
  ) {
    throw new Error("ADMIN_ACCESS_DENIED");
  }

  const identity = await verifyFirebaseToken(
    request,env
  );

  const uid = requireModerator(identity);

  const account = await getFirebaseUser(
    env,uid
  );

  const validSince = Number(account?.validSince);

  if (
    account?.localId !== uid ||
    account.disabled === true ||
    account.deleted === true ||
    account.emailVerified !== true ||
    account.email !== identity.email ||
    !Number.isSafeInteger(validSince) ||
    validSince <= 0 ||
    identity.authTime < validSince
  ) {
    throw new Error("ADMIN_ACCESS_DENIED");
  }

  const safety = await createSafetyReader(
    env,transaction
  ).readSafetyContext(uid);

  if (
    safety.ageGroup !== "adult" ||
    safety.eligible !== true ||
    safety.adultVerified !== true
  ) {
    throw new Error("MODERATOR_VERIFICATION_REQUIRED");
  }

  const grant = await requireAdminPermission({
    verifiedUid:uid,
    permission,
    repository
  });

  return Object.freeze({
    uid,
    role:grant.role,
    permission:grant.permission
  });
}
