function decodeValue(value) {
  if ("stringValue" in value) return value.stringValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("nullValue" in value) return null;
  if ("timestampValue" in value) return value.timestampValue;

  if ("arrayValue" in value) {
    return (value.arrayValue.values || []).map(decodeValue);
  }

  if ("mapValue" in value) {
    return decodeFields(value.mapValue.fields || {});
  }

  return undefined;
}

function decodeFields(fields) {
  return Object.fromEntries(
    Object.entries(fields).map(([key, value]) =>
      [key, decodeValue(value)]
    )
  );
}

export function createMentionDatabase({
  projectId,
  getAccessToken
}) {
  async function readDocument(collection, id) {
    if (!id || typeof id !== "string" || id.includes("/")) {
      return null;
    }

    const token = await getAccessToken();

    const base =
      "https://firestore.googleapis.com/v1/projects/" +
      encodeURIComponent(projectId) +
      "/databases/(default)/documents/";

    const response = await fetch(
      base + collection + "/" + encodeURIComponent(id),
      {
        headers:{
          Authorization:"Bearer " + token
        }
      }
    );

    if (response.status === 404) return null;

    if (!response.ok) {
      throw new Error("Database temporarily unavailable");
    }

    const data = await response.json();

    return decodeFields(data.fields || {});
  }

  return {
    readUser: uid => readDocument("users", uid),
    readUsername: key => readDocument("usernames", key),
    readRequest: id => readDocument("requests", id),
    readApprovedContact: id =>
      readDocument("approvedContacts", id)
  };
}
