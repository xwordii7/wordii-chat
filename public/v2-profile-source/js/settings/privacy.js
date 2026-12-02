import {
  getStoryAccountScope
} from "../status/account-scope.js";

export const DEFAULT_PRIVACY = Object.freeze({
  showOnline:false,
  showLastSeen:false,
  showTyping:false,
  readReceipts:false,
  allowContactMentions:false,
  allowContactFollowRequests:false,
  showProfileToContacts:false
});

export async function openPrivacyStore() {
  const scope = await getStoryAccountScope();

  const key = "wordii-v2-privacy:"+scope;

  async function verifyScope() {
    if (await getStoryAccountScope()!==scope) {
      throw new Error("Account changed");
    }
  }

  function normalize(values) {
    const result = {...DEFAULT_PRIVACY};

    for (const name of Object.keys(result)) {
      if (typeof values?.[name]==="boolean") {
        result[name] = values[name];
      }
    }

    return result;
  }

  return {
    async read() {
      await verifyScope();

      try {
        return normalize(JSON.parse(
          localStorage.getItem(key)||"{}"
        ));
      } catch {
        return {...DEFAULT_PRIVACY};
      }
    },

    async save(values) {
      await verifyScope();

      const next = normalize(values);

      localStorage.setItem(
        key,JSON.stringify(next)
      );

      window.dispatchEvent(
        new CustomEvent("wordii-privacy-change",{
          detail:next
        })
      );

      return next;
    }
  };
}
