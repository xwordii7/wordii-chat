import {
  getAccessToken
} from "../firebase.js";

export function createMigrationDatabase(env) {

  const project = env.FIREBASE_PROJECT_ID;

  if(project !== "wordii-chat-v2") {
    throw new Error("PROJECT_REQUIRED");
  }

  const root =
    `https://firestore.googleapis.com/v1/projects/` +
    `${encodeURIComponent(project)}/databases/(default)/documents`;

  async function request(path,body) {

    const token = await getAccessToken(
      env,
      "https://www.googleapis.com/auth/datastore"
    );

    const response = await fetch(root+path,{

      method:"POST",

      headers:{
        Authorization:`Bearer ${token}`,
        "Content-Type":"application/json"
      },

      body:JSON.stringify(body),

      signal:AbortSignal.timeout(15000),
      redirect:"error"

    });

    if(!response.ok) {
      throw new Error("TRANSACTION_FAILED");
    }

    return await response.json();

  }

  return {

    async begin() {

      const result = await request(
        ":beginTransaction",
        {
          options:{
            readWrite:{}
          }
        }
      );

      if(!result.transaction) {
        throw new Error("TRANSACTION_UNAVAILABLE");
      }

      return result.transaction;

    },

    async commit(transaction,writes) {

      return request(":commit",{
        transaction,
        writes
      });

    },

    async rollback(transaction) {

      return request(":rollback",{
        transaction
      });

    }

  };

}
