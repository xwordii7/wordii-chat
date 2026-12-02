import { getAccessToken } from "../firebase.js";
import { authenticateMessaging } from "../messages/auth.js";

export async function handleBlockedList(request,env) {

  if(request.method !== "POST") {
    return {
      status:405,
      body:{success:false}
    };
  }

  if(
    env.FIREBASE_PROJECT_ID !== "wordii-chat-v2" ||
    env.V2_BLOCK_ENABLED !== "true" ||
    !env.V2_BLOCK_TEST_PROJECT ||
    env.FIREBASE_PROJECT_ID !== env.V2_BLOCK_TEST_PROJECT ||
    env.FIREBASE_PROJECT_ID === "wordii-chat"
  ) {
    return {
      status:503,
      body:{success:false,error:"BLOCK_DISABLED"}
    };
  }

  try {

    const identity = await authenticateMessaging(
      request,env
    );

    const uid = identity.uid;

    if(!/^[a-zA-Z0-9_-]{1,128}$/.test(uid)) {
      throw new Error("INVALID_UID");
    }

    const token = await getAccessToken(
      env,
      "https://www.googleapis.com/auth/datastore"
    );

    const root =
      "https://firestore.googleapis.com/v1/projects/" +
      encodeURIComponent(env.FIREBASE_PROJECT_ID) +
      "/databases/(default)/documents";

    const accounts = [];
    let pageToken = "";
    let pages = 0;

    do {

      const url = new URL(
        root + "/v2BlockedAccounts/" + uid + "/accounts"
      );

      url.searchParams.set("pageSize","100");

      if(pageToken) {
        url.searchParams.set("pageToken",pageToken);
      }

      const response = await fetch(url,{
        headers:{
          Authorization:`Bearer ${token}`
        },
        redirect:"error",
        signal:AbortSignal.timeout(15000)
      });

      if(!response.ok) {
        throw new Error("LIST_FAILED");
      }

      const data = await response.json();

      for(const doc of data.documents || []) {

        const f = doc.fields || {};
        const target = f.targetUid?.stringValue;

        if(
          f.ownerUid?.stringValue === uid &&
          f.blocked?.booleanValue === true &&
          /^[a-zA-Z0-9_-]{1,128}$/.test(target || "")
        ) {
          accounts.push({
            uid:target,
            blocked:true
          });
        }
      }

      pageToken = data.nextPageToken || "";
      pages++;

    } while(pageToken && accounts.length < 1000 && pages < 10);

    return {
      status:200,
      body:{
        success:true,
        accounts,
        truncated:Boolean(pageToken)
      }
    };

  } catch {
    return {
      status:403,
      body:{
        success:false,
        error:"BLOCK_LIST_DENIED"
      }
    };
  }
}
