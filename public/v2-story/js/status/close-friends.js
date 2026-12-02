import {
  getStoryAccountScope,
  assertStoryScope
} from "./account-scope.js";

const MAX_CLOSE_FRIENDS = 100;

export function isEligibleContact(contact) {
  return Boolean(
    contact &&
    typeof contact.uid === "string" &&
    contact.uid.length > 0 &&
    contact.approved === true &&
    contact.blocked === false &&
    contact.blockedBy === false &&
    contact.suspended === false
  );
}

export async function getCloseFriends() {
  const scope = await getStoryAccountScope();

  try {
    const data = JSON.parse(
      localStorage.getItem(
        "wordii-close-friends:"+scope
      ) || "[]"
    );

    return Array.isArray(data)
      ? data.filter(id=>typeof id==="string")
      : [];

  } catch {
    return [];
  }
}

export async function saveCloseFriends(
  selectedIds,approvedContacts
) {
  const scope = await getStoryAccountScope();

  const eligible = new Set(
    approvedContacts
      .filter(isEligibleContact)
      .map(contact=>contact.uid)
  );

  const selected = [...new Set(selectedIds)]
    .filter(id=>eligible.has(id))
    .slice(0,MAX_CLOSE_FRIENDS);

  await assertStoryScope(scope);

  localStorage.setItem(
    "wordii-close-friends:"+scope,
    JSON.stringify(selected)
  );

  return selected;
}

export async function removeCloseFriend(uid) {
  const scope = await getStoryAccountScope();

  const friends = await getCloseFriends();

  await assertStoryScope(scope);

  localStorage.setItem(
    "wordii-close-friends:"+scope,
    JSON.stringify(
      friends.filter(id=>id!==uid)
    )
  );
}
