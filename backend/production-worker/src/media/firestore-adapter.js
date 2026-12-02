import { MEDIA_CONFIG } from "./config.js";

import {
  createMigrationDatabase
} from "../migration/firestore.js";

import {
  readTransactionDocument
} from "../messages/reader.js";

import {
  createChatReader
} from "../messages/chat-reader.js";

import {
  createSafetyReader
} from "../messages/safety-reader.js";

import {
  createRelationshipReader
} from "../messages/relationship-reader.js";

function encode(value) {

  if(value === null) return {nullValue:null};

  if(typeof value === "string")
    return {stringValue:value};

  if(typeof value === "boolean")
    return {booleanValue:value};

  if(Number.isSafeInteger(value))
    return {integerValue:String(value)};

  throw new Error("INVALID_MEDIA_FIELD");

}

export function createMediaFirestoreAdapter(env) {

  if(
    !MEDIA_CONFIG.enabled ||
    !MEDIA_CONFIG.allowProductionWrites ||
    env.MESSAGING_ENABLED !== "true"
  ) {

    throw new Error("MEDIA_DISABLED");

  }

  if(env.FIREBASE_PROJECT_ID !== "wordii-chat-v2") {
    throw new Error("INVALID_PROJECT");
  }

  const database = createMigrationDatabase(env);

  function documentName(path) {

    if(!/^v2Chats\/dm_[a-f0-9]{64}\/media\/[a-f0-9-]{36}$/.test(path)) {

      throw new Error("INVALID_MEDIA_PATH");

    }

    return `projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents/${path}`;

  }

  return {

    async runTransaction(operation) {

      const transaction = await database.begin();

      const writes = [];

      function write(path,data,createOnly) {

        const fields = Object.fromEntries(

          Object.entries(data).map(

            ([key,value])=>[key,encode(value)]

          )

        );

        const entry = {

          update:{

            name:documentName(path),

            fields

          },

          currentDocument:{

            exists:!createOnly

          }

        };

        if(!createOnly) {

          entry.updateMask = {

            fieldPaths:Object.keys(fields)

          };

        }

        writes.push(entry);

      }

      try {

        const result = await operation({

          ...createChatReader(env,transaction),

          ...createSafetyReader(env,transaction),

          ...createRelationshipReader(env,transaction),

          readMedia(path) {

            documentName(path);

            return readTransactionDocument(

              env,path,transaction

            );

          },

          createMedia(path,data) {

            write(path,data,true);

          },

          updateMedia(path,data) {

            write(path,data,false);

          }

        });

        if(writes.length > 1) {

          throw new Error("INVALID_WRITE_COUNT");

        }

        if(writes.length) {

          await database.commit(transaction,writes);

        } else {

          await database.rollback(transaction);

        }

        return result;

      } catch(error) {

        await database.rollback(transaction)
          .catch(()=>{});

        throw error;

      }

    }

  };

}
