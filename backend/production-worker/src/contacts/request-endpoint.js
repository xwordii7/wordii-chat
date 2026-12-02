import {
  handleContactOperation
} from "./contact-endpoint.js";

export function handleContactRequest(request,env) {

  return handleContactOperation(
    request,env,"request"
  );
}
