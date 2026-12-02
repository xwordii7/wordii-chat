import {
  reserveSearchQuota
} from "./search-quota-service.js";

import {
  searchUser
} from "./search-service.js";

import {
  CONTACT_CONFIG
} from "./config.js";

export async function secureUserSearch({
  quotaDatabase,
  searchDatabase,
  authenticatedUid,
  body
}) {

  if(!CONTACT_CONFIG.enabled) {
    throw new Error("CONTACTS_DISABLED");
  }

  await reserveSearchQuota({
    database:quotaDatabase,
    authenticatedUid
  });

  return searchUser({
    database:searchDatabase,
    authenticatedUid,
    body
  });
}
