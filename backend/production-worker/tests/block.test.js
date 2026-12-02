import test from "node:test";
import assert from "node:assert/strict";

import {
  prepareBlockUpdate
} from "../src/account-security/block.js";

import {
  isRelationshipBlocked
} from "../src/account-security/block-policy.js";

const A = "test_user_a";
const B = "test_user_b";

function update(uid, target, relationship, blocked) {
  return prepareBlockUpdate({
    authenticatedUid: uid,
    targetUid: target,
    relationship,
    blocked
  });
}

test("Block account", () => {
  const result = update(A, B, null, true);
  assert.equal(result.blocks[A], true);
  assert.equal(result.blocks[B], false);
  assert.equal(result.status, "NOT_APPROVED");
});

test("Unblock account", () => {
  const first = update(A, B, null, true);
  const result = update(A, B, first, false);
  assert.equal(result.blocks[A], false);
});

test("Preserve opposite user's block", () => {
  let state = update(A, B, null, true);
  state = update(B, A, state, true);
  state = update(A, B, state, false);

  assert.equal(state.blocks[A], false);
  assert.equal(state.blocks[B], true);
  assert.equal(isRelationshipBlocked(state,A,B),true);
});

test("Reject self block", () => {
  assert.throws(() => update(A,A,null,true));
});

test("Reject invalid request", () => {
  assert.throws(() => update(A,B,null,"true"));
});

test("Unblock does not restore contact approval", () => {
  const state = update(A,B,null,false);
  assert.equal(state.approvals[A],false);
  assert.equal(state.approvals[B],false);
});
