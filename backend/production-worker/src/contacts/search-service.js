import { CONTACT_CONFIG } from "./config.js";
import { validateUserSearch } from "./search-validation.js";
import { buildSearchProfile } from "./search-response.js";

export async function searchUser({

  database,
  authenticatedUid,
  body

}) {

  if(!CONTACT_CONFIG.enabled) {
    throw new Error("CONTACTS_DISABLED");
  }

  if(!authenticatedUid) {
    throw new Error("UNAUTHORIZED");
  }

  const {username} = validateUserSearch(body);

  return database.runReadTransaction(async tx=>{

    const sender =
      await tx.readSafetyContext(authenticatedUid);

    if(
      sender?.uid !== authenticatedUid ||
      sender?.eligible !== true ||
      sender.suspended !== false ||
      sender.ageGroup !== "adult"
    ) {
      throw new Error("ACCESS_DENIED");
    }

    const key = username.replace("#","-");

    const directory = await tx.readUsername(key);

    const targetUid = directory?.uid;

    if(!targetUid || targetUid === authenticatedUid) {

      return {success:true,users:[]};

    }

    const profile = await tx.readProfile(targetUid);

    if (
      !profile ||
      profile.uid !== targetUid ||
      profile.usernameKey !== key ||
      profile.disabled === true ||
      profile.deleted === true ||
      profile.suspended === true
    ) {
      return {success:true,users:[]};
    }

    const safety = await tx.readSafetyContext(targetUid);

    const relationship = await tx.readRelationship(
      authenticatedUid,targetUid
    );

    const result = buildSearchProfile({

      profile,
      safety,
      relationship,
      authenticatedUid,
      targetUid

    });

    return {

      success:true,

      users:result ? [result] : []

    };

  });

}
