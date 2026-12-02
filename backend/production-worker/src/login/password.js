export async function verifyFirebasePassword({
  email,
  password,
  expectedUid,
  apiKey
}) {
  if (!email || !password ||
      !expectedUid || !apiKey) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const response = await fetch(
    "https://identitytoolkit.googleapis.com/v1/" +
    "accounts:signInWithPassword?key=" +
    encodeURIComponent(apiKey),
    {
      method: "POST",
      redirect:"error",
      signal:AbortSignal.timeout(15000),
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        password,
        returnSecureToken: true
      })
    }
  );

  if (!response.ok) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const result = await response.json();

  if (
    result.mfaPendingCredential ||
    result.mfaInfo?.length
  ) {
    throw new Error("LOGIN_NOT_ALLOWED");
  }

  if (result.localId !== expectedUid ||
      !result.idToken) {
    throw new Error("INVALID_CREDENTIALS");
  }

  return {
    uid: result.localId,
    idToken: result.idToken
  };
}
