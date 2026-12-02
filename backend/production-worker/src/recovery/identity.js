export function validateRecoveryIdentity(body) {

  if (!body || typeof body.identifier !== "string") {
    throw new Error("INVALID_REQUEST");
  }

  const method = body.method;

  let identifier = body.identifier.trim();

  if (method === "email") {

    identifier = identifier.toLowerCase();

    if (
      identifier.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)
    ) {
      throw new Error("INVALID_EMAIL");
    }

  } else if (method === "mobile") {

    identifier = identifier.replace(/[\s()-]/g,"");

    if (/^[6-9][0-9]{9}$/.test(identifier)) {
      identifier = "+91" + identifier;
    }

    if (!/^\+[1-9][0-9]{7,14}$/.test(identifier)) {
      throw new Error("INVALID_PHONE");
    }

  } else {

    throw new Error("INVALID_METHOD");

  }

  return {method,identifier};

}
