import {
  validateActivation
} from "../activation.js";

export function validateProfileCompletion(body) {

  if(!body || typeof body !== "object") {
    throw new Error("INVALID_REQUEST");
  }

  const data = validateActivation({

    username:"existing_account",

    firstName:body.firstName,
    surname:body.surname,
    dob:body.dob,
    gender:body.gender,

    acceptedTerms:body.acceptedTerms,
    acceptedPrivacy:body.acceptedPrivacy

  });

  delete data.username;

  return data;

}
