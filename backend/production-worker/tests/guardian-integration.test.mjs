import test from "node:test";
import assert from "node:assert/strict";

import { GUARDIAN_POLICY } from "../src/guardian/policy.js";
import { GUARDIAN_ROUTES } from "../src/guardian/routes.js";
import { hasValidGuardianConsent } from "../src/guardian/eligibility.js";
import { getLegalPolicy } from "../src/guardian/legal-policy.js";

test("Independent guardian verification required", () => {
  assert.equal(GUARDIAN_POLICY.requireIndependentVerification, true);
  assert.equal(GUARDIAN_POLICY.requireGuardianRelationshipVerification, true);
});

test("Self approval prohibited", () => {
  assert.equal(GUARDIAN_POLICY.allowSelfApproval, false);
  assert.equal(GUARDIAN_ROUTES.allowSelfApproval, false);
});

test("Client approval prohibited", () => {
  assert.equal(GUARDIAN_POLICY.allowClientSideApproval, false);
  assert.equal(GUARDIAN_ROUTES.allowClientApproval, false);
});

test("Missing consent rejected", () => {
  assert.equal(hasValidGuardianConsent({
    uid: "test-account",
    record: null
  }), false);
});

test("Missing legal configuration rejected", () => {
  assert.equal(getLegalPolicy({}).configured, false);
});

test("Consent revocation supported", () => {
  assert.equal(GUARDIAN_POLICY.allowRevocation, true);
});
