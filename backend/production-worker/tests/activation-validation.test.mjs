import test from "node:test";
import assert from "node:assert/strict";

import {
  validateActivation,
  privacyDefaults
} from "../src/activation.js";

const profile = {
  username: "demo_test",
  firstName: "Demo",
  surname: "Test",
  dob: "2000-01-01",
  gender: "",
  acceptedTerms: true,
  acceptedPrivacy: true
};

test("Adult profile validation", () => {
  assert.equal(
    validateActivation(profile).ageGroup,
    "adult"
  );
});

test("Teen profile correctly classified", () => {
  const date = new Date();
  date.setUTCFullYear(date.getUTCFullYear()-15);

  assert.equal(validateActivation({
    ...profile,
    dob: date.toISOString().slice(0,10)
  }).ageGroup, "teen");
});

test("Missing legal consent rejected", () => {
  assert.throws(() => validateActivation({
    ...profile,
    acceptedTerms: false
  }));
});

test("Invalid DOB rejected", () => {
  assert.throws(() => validateActivation({
    ...profile,
    dob: "2000-02-31"
  }));
});

test("Invalid username rejected", () => {
  assert.throws(() => validateActivation({
    ...profile,
    username: "invalid username"
  }));
});

test("Private account defaults preserved", () => {
  const p = privacyDefaults();
  assert.equal(p.isPublic, false);
  assert.equal(p.showDOB, false);
  assert.equal(p.allowUnknownMessages, false);
  assert.equal(p.allowUnknownCalls, false);
});
