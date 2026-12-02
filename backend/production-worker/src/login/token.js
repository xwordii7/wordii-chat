import { SignJWT, importPKCS8 } from "jose";

export function createTokenIssuer(serviceAccount) {

  if (!serviceAccount?.client_email ||
      !serviceAccount?.private_key) {
    throw new Error("TOKEN_CONFIG_INVALID");
  }

  return {
    async issue(uid) {

      if (typeof uid !== "string" ||
          !uid || uid.length > 128) {
        throw new Error("INVALID_UID");
      }

      const key = await importPKCS8(
        serviceAccount.private_key,
        "RS256"
      );

      return await new SignJWT({ uid })
        .setProtectedHeader({
          alg: "RS256",
          typ: "JWT"
        })
        .setIssuer(serviceAccount.client_email)
        .setSubject(serviceAccount.client_email)
        .setAudience(
          "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit"
        )
        .setIssuedAt()
        .setExpirationTime("5m")
        .sign(key);
    }
  };
}
