import {
  createSearchQuotaDatabase
} from "./search-quota-database.js";

import {
  createSearchDatabase
} from "./search-database.js";

import {
  createContactRequestDatabase
} from "./request-database.js";

import {
  secureUserSearch
} from "./secure-search-service.js";

import {
  manageContactRequest
} from "./request-service.js";

import {
  createInboxDatabase
} from "./inbox-database.js";

import {
  loadContactInbox
} from "./inbox-service.js";

import { CONTACT_CONFIG } from "./config.js";

export function createContactRuntime(env) {

  if(
    env.FIREBASE_PROJECT_ID !== "wordii-chat-v2" ||
    env.CONTACTS_ENABLED !== "true" ||
    !CONTACT_CONFIG.enabled ||
    !CONTACT_CONFIG.allowProductionWrites
  ) {
    throw new Error("CONTACTS_DISABLED");
  }

  return {

    search(authenticatedUid,body) {

      return secureUserSearch({

        quotaDatabase:
          createSearchQuotaDatabase(env),

        searchDatabase:
          createSearchDatabase(env),

        authenticatedUid,
        body
      });
    },

    request(authenticatedUid,body) {

      return manageContactRequest({

        database:
          createContactRequestDatabase(env),

        authenticatedUid,
        body
      });
    },

    inbox(authenticatedUid) {

      return loadContactInbox({

        database:createInboxDatabase(env),
        authenticatedUid
      });
    }
  };
}
