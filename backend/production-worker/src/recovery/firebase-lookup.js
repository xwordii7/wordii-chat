import {
  getAccessToken
} from "../firebase.js";

export function createRecoveryIdentityService(env) {

  async function lookup(field,value) {

    if (
      env.PASSWORD_RECOVERY_ENABLED !== "true"
    ) {
      throw new Error("RECOVERY_DISABLED");
    }

    const project = env.FIREBASE_PROJECT_ID;

    if(!project) {
      throw new Error("PROJECT_UNAVAILABLE");
    }

    const token = await getAccessToken(env);

    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(project)}/accounts:lookup`,
      {
        method:"POST",

        headers:{
          Authorization:`Bearer ${token}`,
          "Content-Type":"application/json"
        },

        body:JSON.stringify({
          [field]:[value]
        }),

        signal:AbortSignal.timeout(15000)
      }
    );

    if(!response.ok) {
      throw new Error("ACCOUNT_LOOKUP_FAILED");
    }

    const data = await response.json();

    if(data.users?.length !== 1) {
      return null;
    }

    return data.users[0];

  }

  return {

    findByEmail(email) {
      return lookup("email",email);
    },

    findByPhone(phone) {
      return lookup("phoneNumber",phone);
    }

  };

}
