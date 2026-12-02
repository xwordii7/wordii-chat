import {
  getLegalPolicy
} from "./guardian/legal-policy.js";

function validateProfileLegalAcceptance(body, env) {

  const policy = getLegalPolicy(env);

  if (!policy.configured ||
      env.LEGAL_DOCUMENTS_APPROVED !== "true") {
    throw new Error("LEGAL_POLICY_UNAVAILABLE");
  }

  if (
    body?.acceptedTerms !== true ||
    body?.acceptedPrivacy !== true
  ) {
    throw new Error("CONSENT_REQUIRED");
  }

  if (
    body.termsVersion !== policy.termsVersion ||
    body.privacyVersion !== policy.privacyVersion
  ) {
    throw new Error("POLICY_VERSION_MISMATCH");
  }

  return {
    termsVersion: policy.termsVersion,
    privacyVersion: policy.privacyVersion
  };
}

import {
  getAccessToken,
  getFirebaseUser
} from "./firebase.js";

import {
  validateActivation,
  privacyDefaults
} from "./activation.js";

export async function activateProfile(env, uid, body) {

  if (env.FIREBASE_PROJECT_ID !== "wordii-chat-v2") {
    throw new Error("Invalid Firebase project");
  }

  const controlledTest =
    env.FIREBASE_PROJECT_ID === "wordii-chat-v2" &&
    env.PROFILE_TEST_ENABLED === "true" &&
    Boolean(env.OTP_TEST_UID) &&
    uid === env.OTP_TEST_UID;

  if (
    env.REGISTRATION_ENABLED !== "true" &&
    !controlledTest
  ) {
    throw new Error("Registration under testing");
  }

  if (!env.OTP_TEST_UID || uid !== env.OTP_TEST_UID) {
    throw new Error("Testing access only");
  }

  const user = await getFirebaseUser(env, uid);

  if (
    !user ||
    user.localId !== uid ||
    user.disabled === true ||
    user.deleted === true ||
    user.emailVerified !== true ||
    !user.email
  ) {
    throw new Error("Email verification required");
  }

  const data = validateActivation(body);
  const legal = validateProfileLegalAcceptance(body, env);

  if (data.ageGroup !== "adult") {
    throw new Error("Consent system not ready");
  }

  const token = await getAccessToken(
    env,
    "https://www.googleapis.com/auth/datastore"
  );

  const root =
    `projects/${env.FIREBASE_PROJECT_ID}` +
    `/databases/(default)/documents`;

  const string = value => ({ stringValue: value });
  const bool = value => ({ booleanValue: value });

  const privacy = privacyDefaults();

  const writes = [
    {
      update: {
        name: `${root}/usernames/${data.username}`,
        fields: {
          uid: string(uid)
        }
      },
      currentDocument: { exists: false },
      updateTransforms: [{
        fieldPath: "createdAt",
        setToServerValue: "REQUEST_TIME"
      }]
    },
    {
      update: {
        name: `${root}/users/${uid}`,
        fields: {
          uid: string(uid),
          suspended: bool(false),
          disabled: bool(false),
          deleted: bool(false),
          status: string("PENDING_VERIFICATION"),
          username: string("@" + data.username),
          usernameKey: string(data.username),
          displayName: string(
            `${data.firstName} ${data.surname}`
              .trim().slice(0, 30)
          ),
          isPublic: bool(false),
          showOnline: bool(false)
        }
      },
      currentDocument: { exists: false },
      updateTransforms: [{
        fieldPath: "createdAt",
        setToServerValue: "REQUEST_TIME"
      }]
    },
    {
      update: {
        name: `${root}/privateProfiles/${uid}`,
        fields: {
          firstName: string(data.firstName),
          surname: string(data.surname),
          dob: string(data.dob),
          gender: data.gender
            ? string(data.gender)
            : { nullValue: null },
          ageGroup: string(data.ageGroup),
          acceptedTerms: bool(true),
          acceptedPrivacy: bool(true),
          termsVersion: string(legal.termsVersion),
          privacyVersion: string(legal.privacyVersion),
          privacy: {
            mapValue: {
              fields: Object.fromEntries(
                Object.entries(privacy).map(
                  ([key, value]) => [key, bool(value)]
                )
              )
            }
          }
        }
      },
      currentDocument: { exists: false },
      updateTransforms: [
        {
          fieldPath: "createdAt",
          setToServerValue: "REQUEST_TIME"
        },
        {
          fieldPath: "legalAcceptedAt",
          setToServerValue: "REQUEST_TIME"
        }
      ]
    }
  ];

  const response = await fetch(
    `https://firestore.googleapis.com/v1/${root}:commit`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ writes }),
      signal: AbortSignal.timeout(15000),
      redirect: "error"
    }
  );

  if (!response.ok) {
    throw new Error("Profile activation failed");
  }

  return {
    ok: true,
    status: "PENDING_VERIFICATION",
    communicationAllowed: false,
    username: "@" + data.username
  };
}
