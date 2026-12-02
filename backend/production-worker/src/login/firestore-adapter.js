import { getAccessToken } from "../firebase.js";

function decodeFields(fields = {}) {
  const result = Object.create(null);

  for (const [key,value] of Object.entries(fields)) {

    if ("stringValue" in value) {
      result[key] = value.stringValue;
    } else if ("booleanValue" in value) {
      result[key] = value.booleanValue;
    } else if ("integerValue" in value) {
      result[key] = Number(value.integerValue);
    } else if ("timestampValue" in value) {
      result[key] = value.timestampValue;
    } else if ("nullValue" in value) {
      result[key] = null;
    }

  }

  return result;
}

export function createFirestoreLoginDatabase(env) {

  if (env.FIREBASE_PROJECT_ID !== "wordii-chat-v2") {
    throw new Error("INVALID_PROJECT");
  }

  let accessToken = null;

  async function getToken() {
    if (!accessToken) {
      accessToken = await getAccessToken(
        env,
        "https://www.googleapis.com/auth/datastore"
      );
    }

    return accessToken;
  }

  return {

    async readDocument(collection,id) {

      if (!["usernames","users","privateProfiles"].includes(collection)) {
        throw new Error("COLLECTION_NOT_ALLOWED");
      }

      if (
        typeof id !== "string" ||
        !id ||
        id.length > 128 ||
        id.includes("/") ||
        id === "." ||
        id === ".."
      ) {
        return null;
      }

      const project = encodeURIComponent(
        env.FIREBASE_PROJECT_ID
      );

      const url =
        `https://firestore.googleapis.com/v1/projects/${project}` +
        `/databases/(default)/documents/${collection}/` +
        encodeURIComponent(id);

      const response = await fetch(url,{
        redirect:"error",
        signal:AbortSignal.timeout(15000),
        headers:{
          Authorization:
            `Bearer ${await getToken()}`
        }
      });

      if (response.status === 404) {
        return null;
      }

      if (!response.ok) {
        throw new Error("DATABASE_UNAVAILABLE");
      }

      const data = await response.json();

      const expectedName =
        "projects/wordii-chat-v2/databases/(default)/documents/"
        + collection + "/" + id;

      if(data.name !== expectedName) {
        throw new Error("DOCUMENT_MISMATCH");
      }

      return decodeFields(data.fields);

    }

  };

}
