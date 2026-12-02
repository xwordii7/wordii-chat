import {
  handleContactOperation
} from "./contact-endpoint.js";

export function handleUserSearch(request,env) {

  return handleContactOperation(
    request,env,"search"
  );
}
