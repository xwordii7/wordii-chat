export function getConsentDocumentPath(
  projectId,
  uid
) {

  if(
    typeof projectId !== "string" ||
    projectId !== "wordii-chat-v2"
  ) {
    throw new Error("INVALID_PROJECT");
  }

  if(
    typeof uid !== "string" ||
    !uid ||
    uid.length > 128 ||
    uid.includes("/") ||
    uid === "." ||
    uid === ".." ||
    /^__.*__$/.test(uid)
  ) {
    throw new Error("INVALID_ACCOUNT");
  }

  return (
    `projects/${projectId}` +
    `/databases/(default)/documents` +
    `/guardianConsents/${uid}`
  );

}
