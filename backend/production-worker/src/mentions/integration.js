import { handleMentionSearch } from "./endpoint.js";
import { createContactVerifier } from "./contacts.js";
import { getApprovedRelationship } from "./relationship.js";

const verifyApprovedContact = createContactVerifier({
  getApprovedRelationship
});

export async function mentionRoute(request, dependencies) {
  return handleMentionSearch(request, {
    ...dependencies,
    verifyApprovedContact
  });
}
