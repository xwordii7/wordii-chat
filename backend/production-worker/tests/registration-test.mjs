import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeUsername
} from "../src/registration.js";

test("Normal username", () => {
  assert.equal(normalizeUsername("wordii"), "wordii");
});

test("Lowercase normalization", () => {
  assert.equal(normalizeUsername("@XWORDII"), "xwordii");
});

test("Dot supported", () => {
  assert.equal(normalizeUsername("wordii.chat"), "wordii.chat");
});

test("Underscore supported", () => {
  assert.equal(normalizeUsername("wordii_chat"), "wordii_chat");
});

test("Reject hashtag", () => {
  assert.throws(() => normalizeUsername("wordii#123"));
});

test("Reject consecutive dots", () => {
  assert.throws(() => normalizeUsername("wordii..chat"));
});

test("Reject invalid length", () => {
  assert.throws(() => normalizeUsername("ab"));
});

test("Reject invalid characters", () => {
  assert.throws(() => normalizeUsername("wordii/chat"));
});
