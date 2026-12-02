import {
  getAccessToken
} from "../firebase.js";

export async function readMigrationProfiles(
  env,uid,transaction
) {

  if(
    typeof uid !== "string" ||
    !uid ||
    uid.length > 128 ||
    uid.includes("/") ||
    uid === "." ||
    uid === ".." ||
    !transaction
  ) {
    throw new Error("INVALID_REQUEST");
  }

  const root =
    `projects/${env.FIREBASE_PROJECT_ID}` +
    `/databases/(default)/documents`;

  const userPath =
    `${root}/users/${uid}`;

  const privatePath =
    `${root}/privateProfiles/${uid}`;

  const token = await getAccessToken(
    env,
    "https://www.googleapis.com/auth/datastore"
  );

  const response = await fetch(
    `https://firestore.googleapis.com/v1/${root}:batchGet`,
    {

      method:"POST",

      headers:{
        Authorization:`Bearer ${token}`,
        "Content-Type":"application/json"
      },

      body:JSON.stringify({

        documents:[
          userPath,
          privatePath
        ],

        transaction

      }),

      signal:AbortSignal.timeout(15000)

    }
  );

  if(!response.ok) {
    throw new Error("PROFILE_READ_FAILED");
  }

  const results = await response.json();

  if(!Array.isArray(results)) {
    throw new Error("INVALID_DATABASE_RESPONSE");
  }

  const user = results.find(
    item=>item.found?.name === userPath
  );

  const privateProfile = results.find(
    item=>item.found?.name === privatePath
  );

  const privateMissing = results.some(
    item=>item.missing === privatePath
  );

  return {

    profile:user?.found?.fields || null,

    privateProfileExists:!!privateProfile,

    privateProfileMissing:privateMissing

  };

}
