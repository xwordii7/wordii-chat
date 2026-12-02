import test from "node:test";
import assert from "node:assert/strict";

import {
  validateActivation,
  privacyDefaults
} from "../src/activation.js";

const sample = {
  username: "wordii.test",
  firstName: "Test",
  surname: "User",
  dob: "2000-01-01",
  gender: "",
  acceptedTerms: true,
  acceptedPrivacy: true
};

test("Valid registration", () => {
  assert.equal(
    validateActivation(sample).username,
    "wordii.test"
  );
});

test("Reject invalid DOB", () => {
  assert.throws(() => validateActivation({
    ...sample, dob: "2000-02-31"
  }));
});

test("Reject underage registration", () => {
  assert.throws(() => validateActivation({
    ...sample, dob: "2025-01-01"
  }));
});

test("Require terms acceptance", () => {
  assert.throws(() => validateActivation({
    ...sample, acceptedTerms: false
  }));
});

test("Require privacy acceptance", () => {
  assert.throws(() => validateActivation({
    ...sample, acceptedPrivacy: false
  }));
});

test("Private profile by default", () => {
  const p = privacyDefaults();
  assert.equal(p.isPublic, false);
  assert.equal(p.allowUnknownMessages, false);
  assert.equal(p.showDOB, false);
  assert.equal(p.showGender, false);
});

test("Teen account classification", () => {
  const dob = new Date();
  dob.setUTCFullYear(dob.getUTCFullYear() - 15);

  assert.equal(validateActivation({
    ...sample,
    dob: dob.toISOString().slice(0, 10)
  }).ageGroup, "teen");
});
